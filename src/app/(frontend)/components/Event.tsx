import Link from 'next/link';
import styles from './Event.module.css';
import Image from 'next/image'

type ISODateish = string | Date;

function toDate(d?: ISODateish): Date | undefined {
  if (!d) return undefined;
  return d instanceof Date ? d : new Date(d);
}

function formatDate(d: Date, opts?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(undefined, opts).format(d);
}

export default function Event({
  name,
  start,
  end,
  location,
  description,
  imageUrl,
  eventUrl,
  showDate = true,
  timeZone,
}: {
  name: string;
  start: ISODateish;
  end?: ISODateish;
  location?: string;
  description?: string;
  imageUrl?: string;
  eventUrl?: string;
  showDate?: boolean;
  timeZone?: string;
}) {
  const startDate = toDate(start);
  const endDate = toDate(end);

  if (!startDate || isNaN(startDate.getTime())) {
    throw new Error('Invalid start date/time passed to <Event />');
  }

  const month = startDate.toLocaleString(undefined, { month: 'short', timeZone });
  const day = startDate.getDate();

  const now = new Date();
  const endsWhen = endDate && !isNaN(endDate.getTime()) ? endDate : startDate;
  const isPast = endsWhen.getTime() < now.getTime();

  const timeOpts: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  };

  const formattedStartTime = formatDate(startDate, timeOpts);
  const formattedEndTime =
    endDate && !isNaN(endDate.getTime()) ? formatDate(endDate, timeOpts) : undefined;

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
                  {startDate.toDateString() === (endDate as Date).toDateString()
                    ? formattedEndTime
                    : `${formatDate(endDate as Date, { month: 'short', day: 'numeric', timeZone })} ${formattedEndTime}`}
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