import mongoose from 'mongoose';
import { connectToDatabase } from '../src/config/db.js';
import { Item } from '../src/models/item.model.js';
import { triggerItemMatching } from '../src/modules/matches/matches.service.js';

const eligibleStatuses = ['open', 'under_review'];

const reprocessFailedMatches = async () => {
  await connectToDatabase();

  const items = await Item.find({
    status: { $in: eligibleStatuses },
    imagePath: { $ne: null },
    matchingStatus: 'failed'
  })
    .sort({ createdAt: 1 })
    .select('_id name type status matchingStatus createdAt');

  console.log(
    `[KhojAI][AI] Found ${items.length} eligible historical items for failed-match reprocessing`
  );

  let processed = 0;
  let failed = 0;

  for (const item of items) {
    try {
      console.log(
        `[KhojAI][AI] Reprocessing item ${item._id.toString()} (${item.type}:${item.name})`
      );
      await triggerItemMatching(item._id);
      processed += 1;
    } catch (error) {
      failed += 1;
      const message = error instanceof Error ? error.message : String(error);
      console.error(
        `[KhojAI][AI] Failed to reprocess item ${item._id.toString()} (${item.type}:${item.name}): ${message}`
      );
      await Item.findByIdAndUpdate(item._id, {
        matchingStatus: 'failed'
      });
    }
  }

  console.log(
    `[KhojAI][AI] Historical reprocess complete. processed=${processed} failed=${failed}`
  );
};

reprocessFailedMatches()
  .catch((error) => {
    console.error('[KhojAI][AI] Historical reprocess crashed', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
