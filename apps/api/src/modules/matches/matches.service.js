import fs from 'node:fs';
import path from 'node:path';
import { env } from '../../config/env.js';
import { Item } from '../../models/item.model.js';
import { Match } from '../../models/match.model.js';
import { Notification } from '../../models/notification.model.js';
import { createNotification } from '../notifications/notifications.service.js';

const getRepoRoot = () => path.resolve(env.mediaRoot, '..', '..');

const toStoredPath = (absoluteFilePath) =>
  absoluteFilePath
    ? path.relative(getRepoRoot(), absoluteFilePath).split(path.sep).join('/')
    : null;

const toAbsolutePath = (storedPath) =>
  storedPath ? path.resolve(getRepoRoot(), storedPath) : null;

const computeFileHash = (absoluteFilePath) => {
  if (!absoluteFilePath || !fs.existsSync(absoluteFilePath)) {
    return null;
  }

  const buffer = fs.readFileSync(absoluteFilePath);
  return Buffer.from(buffer).toString('base64url').slice(0, 64);
};

const getErrorMessage = (error) => (error instanceof Error ? error.message : String(error));

const logAiEvent = (level, message, metadata = {}) => {
  const payload = Object.keys(metadata).length ? ` ${JSON.stringify(metadata)}` : '';
  console[level](`[KhojAI][AI] ${message}${payload}`);
};

const callAiService = async (endpoint, body) => {
  try {
    const response = await fetch(`${env.aiServiceBaseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const responseText = await response.text().catch(() => '');
      logAiEvent('error', 'AI service request failed', {
        endpoint,
        status: response.status,
        itemId: body.itemId || body.sourceItemId || null,
        responseText: responseText.slice(0, 240)
      });
      throw new Error(`AI service error ${response.status}`);
    }

    return response.json();
  } catch (error) {
    logAiEvent('error', 'AI service request crashed', {
      endpoint,
      itemId: body.itemId || body.sourceItemId || null,
      error: getErrorMessage(error)
    });
    throw error;
  }
};

const createMatchNotifications = async (sourceItem, storedMatches, candidateMap) => {
  if (!storedMatches.length) {
    return;
  }

  const recipientIds = new Set([sourceItem.reportedByUserId.toString()]);
  for (const match of storedMatches) {
    const candidate = candidateMap.get(match.candidateItemId.toString());
    if (candidate) {
      recipientIds.add(candidate.reportedByUserId.toString());
    }
  }

  await Promise.all(
    [...recipientIds].map(async (recipientUserId) => {
      const linkPath = `/items/${sourceItem._id}`;
      const existingNotification = await Notification.findOne({
        recipientUserId,
        type: 'match_suggested',
        linkPath
      }).select('_id');

      if (existingNotification) {
        return existingNotification;
      }

      return createNotification({
        recipientUserId,
        itemId: sourceItem._id,
        type: 'match_suggested',
        title: 'Possible match found',
        message: `The system found possible matches for ${sourceItem.name}.`,
        linkPath
      });
    })
  );
};

export const prepareStoredFileMetadata = (file) => {
  if (!file?.path) {
    return {
      imagePath: null,
      thumbnailPath: null,
      imageHash: null
    };
  }

  return {
    imagePath: toStoredPath(file.path),
    thumbnailPath: toStoredPath(file.path),
    imageHash: computeFileHash(file.path)
  };
};

export const clearMatchesForItem = async (itemId) => {
  await Match.deleteMany({
    $or: [{ sourceItemId: itemId }, { candidateItemId: itemId }]
  });
};

export const resolveMatchesForItem = async (itemId) => {
  await Match.updateMany(
    {
      $or: [{ sourceItemId: itemId }, { candidateItemId: itemId }]
    },
    {
      status: 'resolved'
    }
  );
};

export const convertMatchesForItemToClaim = async (itemId) => {
  await Match.updateMany(
    {
      $or: [{ sourceItemId: itemId }, { candidateItemId: itemId }],
      status: 'suggested'
    },
    {
      status: 'converted_to_claim'
    }
  );
};

export const listMatchesForItem = async (itemId) =>
  Match.find({ sourceItemId: itemId })
    .populate('candidateItemId')
    .sort({ score: -1, createdAt: -1 });

export const triggerItemMatching = async (itemInput) => {
  const item =
    itemInput instanceof Item ? itemInput : await Item.findById(itemInput.toString());

  if (!item || !item.imagePath) {
    return [];
  }

  const absoluteImagePath = toAbsolutePath(item.imagePath);

  if (!absoluteImagePath || !fs.existsSync(absoluteImagePath)) {
    await Item.findByIdAndUpdate(item._id, {
      matchingStatus: 'failed'
    });
    logAiEvent('error', 'Cannot compute embedding because the item image is missing', {
      itemId: item._id.toString(),
      imagePath: item.imagePath
    });
    throw new Error('Image file does not exist');
  }

  const embeddingResult = await callAiService('/internal/v1/embeddings', {
    itemId: item._id.toString(),
    imagePath: absoluteImagePath
  });

  await Item.findByIdAndUpdate(item._id, {
    embeddingVector: embeddingResult.embedding,
    embeddingVersion: embeddingResult.modelName
  });
  logAiEvent('info', 'Stored item embedding', {
    itemId: item._id.toString(),
    modelName: embeddingResult.modelName
  });

  const candidateType = item.type === 'lost' ? 'found' : 'lost';
  const candidateItems = await Item.find({
    _id: { $ne: item._id },
    type: candidateType,
    status: { $in: ['open', 'under_review'] },
    imagePath: { $ne: null },
    embeddingVector: { $exists: true, $ne: [] }
  });

  await Match.deleteMany({ sourceItemId: item._id });

  if (!candidateItems.length) {
    await Item.findByIdAndUpdate(item._id, {
      matchingStatus: 'completed'
    });
    logAiEvent('info', 'No candidate items were available for matching', {
      itemId: item._id.toString(),
      candidateType
    });
    return [];
  }

  const candidateMap = new Map(
    candidateItems.map((candidate) => [candidate._id.toString(), candidate])
  );

  const searchResult = await callAiService('/internal/v1/search', {
    sourceItemId: item._id.toString(),
    sourceEmbedding: embeddingResult.embedding,
    candidateItems: candidateItems.map((candidate) => ({
      itemId: candidate._id.toString(),
      embedding: candidate.embeddingVector
    })),
    threshold: 0.72,
    topK: 5
  });

  const storedMatches = [];
  for (const match of searchResult.matches || []) {
    const created = await Match.findOneAndUpdate(
      {
        sourceItemId: item._id,
        candidateItemId: match.itemId
      },
      {
        sourceItemId: item._id,
        candidateItemId: match.itemId,
        score: match.score,
        modelName: embeddingResult.modelName,
        status: 'suggested',
        generatedAt: new Date()
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );
    storedMatches.push(created);
  }

  await Item.findByIdAndUpdate(item._id, {
    matchingStatus: 'completed'
  });

  await createMatchNotifications(item, storedMatches, candidateMap);
  logAiEvent('info', 'Completed AI match search', {
    itemId: item._id.toString(),
    candidateCount: candidateItems.length,
    storedMatches: storedMatches.length,
    modelName: embeddingResult.modelName
  });
  return storedMatches;
};
