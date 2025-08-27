import { notFound } from 'next/navigation'
import Image from 'next/image'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { RichText } from '@payloadcms/richtext-lexical/react'

type ISODateish = string | Date

function toDate(d?: ISODateish): Date | undefined {
  if (!d) return undefined
  return d instanceof Date ? d : new Date(d)
}

function fmtTime(d: Date, tz?: string) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: tz,
  }).format(d)
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }>}) {
  const { slug } = await params;
  const payload = await getPayload({ config })

  const res = await payload.find({
    collection: 'events',
    depth: 2,
    limit: 1,
    where: { slug: { equals: slug } },
  } as any)

  const event = (res as any)?.docs?.[0]
  if (!event) return notFound()

  const start = toDate(event.start)
  const end = toDate(event.end)
  const tz: string | undefined = event.timeZone || undefined

  const month = start ? start.toLocaleString(undefined, { month: 'short', timeZone: tz }) : ''
  const day = start ? start.getDate() : ('' as any)

  const startTime = start ? fmtTime(start, tz) : ''
  const endTime = end && !isNaN(end.getTime()) ? fmtTime(end, tz) : undefined

  const img =
    (typeof event.image === 'object' ? event.image?.url : undefined) ||
    event.imageUrl ||
    undefined

  return (
    <div className="event-detail">
      {/* LEFT SIDEBAR */}
      <aside className="event-detail__sidebar">
        <div className="event-detail__media">
          {img ? (
            <Image src={img} alt={event.name} fill />
          ) : (
            <div className="event-detail__placeholder" />
          )}

          {start && (
            <time className="home-card__badge" dateTime={start.toISOString()}>
              <span className="home-card__badge-month">{month}</span>
              <span className="home-card__badge-day">{day}</span>
            </time>
          )}
        </div>

        <div className="event-detail__meta">
          {/* Just times, like your Event component (no full dates here) */}
          {start && (
            <div className="event-detail__row">
              <span className="event-detail__label">Time</span>
              <span className="event-detail__value">
                <time dateTime={start.toISOString()}>{startTime}</time>
                {endTime && (
                  <>
                    <span aria-hidden>&nbsp;–&nbsp;</span>
                    <time dateTime={end?.toISOString()}>{endTime}</time>
                  </>
                )}
              </span>
            </div>
          )}

          {event.location && (
            <div className="event-detail__row">
              <span className="event-detail__label">Location</span>
              <span className="event-detail__value">{event.location}</span>
            </div>
          )}
        </div>
      </aside>

      {/* RIGHT CONTENT */}
      <article className="event-detail__content">
        <h1 className="event-detail__title">{event.name}</h1>
        <div className="prose">
          {event.body ? (
            <RichText data={event.body} />
          ) : event.description ? (
            <p>{event.description}</p>
          ) : null}
        </div>
      </article>
    </div>
  )
}
