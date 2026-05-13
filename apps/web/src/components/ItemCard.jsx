import { Link } from 'react-router-dom';
import { StatusBadge } from './StatusBadge.jsx';

const mediaBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:4000';

export const ItemCard = ({ item, footerAction = null }) => {
  const imageUrl = item.imagePath ? `${mediaBaseUrl}/media/${item.imagePath.replace('storage/items/', '')}` : null;

  return (
    <article className="group panel overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative h-52 overflow-hidden bg-surfaceAlt">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`${item.name} in ${item.category}`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/8 via-surfaceAlt to-accent/10 text-sm font-semibold uppercase tracking-[0.18em] text-muted">
            No image
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-backdrop/55 to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="k-badge">{item.type}</span>
          <StatusBadge status={item.status} />
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-text">{item.name}</h2>
          <p className="mt-1 text-sm text-muted">{item.category}</p>
        </div>

        <p className="min-h-[72px] text-sm leading-7 text-muted">{item.description}</p>

        <div className="flex items-center justify-between gap-3 text-sm text-muted">
          <span className="truncate">{item.reportedLocation}</span>
          <span>{new Date(item.reportedDate).toLocaleDateString()}</span>
        </div>

        <div className="flex flex-col gap-3">
          <Link className="btn-secondary w-full" to={`/items/${item._id}`}>
            View Details
          </Link>
          {footerAction}
        </div>
      </div>
    </article>
  );
};
