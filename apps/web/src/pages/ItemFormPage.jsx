import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Field } from '../components/Field.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { queryClient } from '../lib/queryClient.js';
import { createItem } from '../services/items.js';

const schema = z
  .object({
    type: z.enum(['lost', 'found']),
    name: z.string().min(2),
    category: z.string().min(2),
    description: z.string().min(5),
    brand: z.string().optional(),
    color: z.string().optional(),
    reportedDate: z.string().min(1),
    reportedLocation: z.string().min(2),
    depositLocation: z.string().optional(),
    image: z.any().optional()
  })
  .superRefine((value, context) => {
    if (value.type === 'found' && !value.depositLocation) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['depositLocation'],
        message: 'Deposit location is required for found items'
      });
    }
  });

export const ItemFormPage = () => {
  const navigate = useNavigate();
  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'lost',
      name: '',
      category: '',
      description: '',
      brand: '',
      color: '',
      reportedDate: new Date().toISOString().slice(0, 10),
      reportedLocation: '',
      depositLocation: ''
    }
  });
  const type = watch('type');

  const createItemMutation = useMutation({
    mutationFn: async (values) => {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (key === 'image') {
          if (value?.[0]) {
            formData.append('image', value[0]);
          }
          return;
        }
        if (value) {
          formData.append(key, value);
        }
      });
      return createItem(formData);
    },
    onSuccess: async (item) => {
      await queryClient.invalidateQueries({ queryKey: ['items'] });
      navigate(`/items/${item._id}`);
    }
  });

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="New Report"
        title="Create a lost or found report"
        description="Use structured fields so the system can search accurately and generate better AI matches."
      />

      <div className="grid gap-6 xl:grid-cols-[1.35fr,0.8fr]">
        <form
          className="panel noise-mask grid gap-5 p-6 md:grid-cols-2"
          onSubmit={handleSubmit((values) => createItemMutation.mutate(values))}
        >
          <input type="hidden" {...register('type')} />

          <div className="md:col-span-2">
            <Field label="Report Type" error={errors.type?.message}>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  className={`rounded-[24px] border p-4 text-left transition ${
                    type === 'lost'
                      ? 'border-primary bg-primary/10 text-text shadow-glow'
                      : 'border-border bg-surfaceAlt/65 text-muted hover:border-primary/25 hover:text-text'
                  }`}
                  onClick={() => setValue('type', 'lost', { shouldValidate: true })}
                >
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                    Lost
                  </div>
                  <p className="mt-2 text-sm leading-7">
                    Report something you misplaced and want to recover.
                  </p>
                </button>
                <button
                  type="button"
                  className={`rounded-[24px] border p-4 text-left transition ${
                    type === 'found'
                      ? 'border-primary bg-primary/10 text-text shadow-glow'
                      : 'border-border bg-surfaceAlt/65 text-muted hover:border-primary/25 hover:text-text'
                  }`}
                  onClick={() => setValue('type', 'found', { shouldValidate: true })}
                >
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                    Found
                  </div>
                  <p className="mt-2 text-sm leading-7">
                    Record an item you discovered and deposited for safekeeping.
                  </p>
                </button>
              </div>
            </Field>
          </div>

          <Field label="Item Name" error={errors.name?.message}>
            <input className="field" placeholder="Phone, wallet, ID card..." {...register('name')} />
          </Field>
          <Field label="Category" error={errors.category?.message}>
            <input className="field" placeholder="Electronics, documents..." {...register('category')} />
          </Field>
          <Field label="Reported Date" error={errors.reportedDate?.message}>
            <input className="field" type="date" {...register('reportedDate')} />
          </Field>
          <Field label="Reported Location" error={errors.reportedLocation?.message}>
            <input className="field" placeholder="Library, canteen, corridor..." {...register('reportedLocation')} />
          </Field>
          <Field label="Brand" error={errors.brand?.message}>
            <input className="field" placeholder="Samsung, Apple, Fastrack..." {...register('brand')} />
          </Field>
          <Field label="Color" error={errors.color?.message}>
            <input className="field" placeholder="Black, red, silver..." {...register('color')} />
          </Field>

          {type === 'found' ? (
            <div className="md:col-span-2">
              <Field label="Deposit Location" error={errors.depositLocation?.message}>
                <input
                  className="field"
                  placeholder="Office, IT building, security desk..."
                  {...register('depositLocation')}
                />
              </Field>
            </div>
          ) : null}

          <div className="md:col-span-2">
            <Field label="Description" error={errors.description?.message}>
              <textarea
                className="field min-h-36"
                placeholder="Describe the item clearly, including condition and identifying context."
                {...register('description')}
              />
            </Field>
          </div>

          <div className="md:col-span-2">
            <Field
              label={type === 'found' ? 'Image Upload' : 'Image Upload'}
              hint={type === 'found' ? 'Required for found items' : 'Optional for lost items'}
              error={errors.image?.message}
            >
              <input
                className="field file:mr-4 file:rounded-full file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:font-semibold file:text-primary"
                type="file"
                accept="image/*"
                {...register('image')}
              />
            </Field>
          </div>

          {createItemMutation.isError ? (
            <div className="md:col-span-2 rounded-2xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
              {createItemMutation.error.message}
            </div>
          ) : null}

          <div className="md:col-span-2 flex flex-wrap gap-3">
            <button className="btn-primary" type="submit" disabled={createItemMutation.isPending}>
              {createItemMutation.isPending ? 'Saving report...' : 'Create Report'}
            </button>
            <Link className="btn-ghost" to="/items">
              Cancel
            </Link>
          </div>
        </form>

        <aside className="space-y-6">
          <div className="panel noise-mask p-6">
            <div className="k-badge">Quality tips</div>
            <h2 className="mt-4 text-2xl font-bold text-text">Improve AI match quality</h2>
            <ul className="mt-5 space-y-4 text-sm leading-7 text-muted">
              <li>Use a clear item name and category so the listing is easier to scan.</li>
              <li>Describe color, brand, and location details consistently.</li>
              <li>For found items, upload a visible image and provide the exact deposit location.</li>
            </ul>
          </div>

          <div className="panel noise-mask p-6">
            <div className="k-badge">Workflow</div>
            <h2 className="mt-4 text-2xl font-bold text-text">What happens next</h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-muted">
              <p>Lost reports become searchable immediately for the campus community.</p>
              <p>Found reports can be claimed by other users after admin review.</p>
              <p>Approved recoveries remain under review until physical handover is confirmed.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
