import Link from 'next/link';
import styles from './Event.module.css';
import Image from 'next/image'

type ISODateish = string | Date;

const EST_TZ = 'America/New_York' as const;

function toDate(d?: ISODateish): Date | undefined {
  if (!d) return undefined;
  return d instanceof Date ? d : new Date(d);
}

function formatDate(d: Date, opts?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(undefined, { timeZone: EST_TZ, ...opts }).format(d);
}

export default function Event({
  name,
  start,
  end,
  location,
  description,
  imageUrl,
  eventUrl,
}: {
  name: string;
  start: ISODateish;
  end?: ISODateish;
  location?: string;
  description?: string;
  imageUrl?: string;
  eventUrl?: string;
  showDate?: boolean;
}) {
  const startDate = toDate(start);
  const endDate = toDate(end);

  if (!startDate || isNaN(startDate.getTime())) {
    throw new Error('Invalid start date/time passed to <Event />');
  }

  // ⬅️ month/day computed in EST (no getDate())
  const month = formatDate(startDate, { month: 'short' });
  const day = Number(formatDate(startDate, { day: 'numeric' }));

  const now = new Date();
  const endsWhen = endDate && !isNaN(endDate.getTime()) ? endDate : startDate;
  const isPast = endsWhen.getTime() < now.getTime();

  const timeOpts: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: EST_TZ, // ⬅️ force EST
  };

  const formattedStartTime = formatDate(startDate, timeOpts);
  const formattedEndTime =
    endDate && !isNaN(endDate.getTime()) ? formatDate(endDate, timeOpts) : undefined;

  // Helper for same-calendar-day in EST (inline via format strings)
  const sameDayEST =
    endDate &&
    formatDate(startDate, { year: 'numeric', month: 'numeric', day: 'numeric' }) ===
      formatDate(endDate, { year: 'numeric', month: 'numeric', day: 'numeric' });

  return (
    <Link
      href={eventUrl || '#'}
      className={styles['event__link-wrap']}
      aria-label={`Open details for ${name}`}
    >
      <article className={styles.event}>
        {imageUrl && (
          <div className={styles['event__image-wrapper']}>
            <Image src={imageUrl} fill alt={name} className={styles['event__image']} />
            <time
              className={`${styles['event__badge']} ${isPast ? styles['event__badge--past'] : ''}`}
              dateTime={startDate.toISOString()}
            >
              <span className={styles['event__badge-month']}>{month}</span>
              <span className={styles['event__badge-day']}>{day}</span>
            </time>
          </div>
        )}
  
        <div className={styles['event__content']}>
          <h3 className={styles['event__name']}>{name}</h3>
  
          <div className={styles['event__time-row']}>
            <time className={styles['event__start-time']} dateTime={startDate.toISOString()}>
              {formattedStartTime}
            </time>
  
            {formattedEndTime && (
              <>
                <span className={styles['event__time-sep']} aria-hidden="true">&nbsp;–&nbsp;</span>
                <time className={styles['event__end-time']} dateTime={(endDate as Date).toISOString()}>
                  {sameDayEST
                    ? formattedEndTime
                    : `${formatDate(endDate as Date, { month: 'short', day: 'numeric' })} ${formattedEndTime}`}
                </time>
              </>
            )}
          </div>
  
          {location && <p className={styles['event__location']}>{location}</p>}
          {description && <p className={styles['event__description']}>{description}</p>}
  
          {/* Just styled text; NOT a link */}
          <span className={styles['event__link']} aria-hidden="true">More Info →</span>
        </div>
      </article>
    </Link>
  );    
}
