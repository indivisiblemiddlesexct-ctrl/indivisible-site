import { getPayload } from 'payload'
import config from '@/payload.config'
import Image from 'next/image'
import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'

type ISODateish = string | Date
const EST_TZ = 'America/New_York' as const;

function toDate(d?: ISODateish): Date | undefined {
  if (!d) return undefined
  return d instanceof Date ? d : new Date(d)
}

function fmtTime(d: Date ) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: EST_TZ,
  }).format(d)
}

export default async function HomePage() {
  const payload = await getPayload({ config })

  // Home (hero + banner)
  const home = await payload.findGlobal({ slug: 'home-page', depth: 2 })
  const hero: any = (home as any)?.hero ?? {}

  const heroImg = typeof hero.image === 'object' ? hero.image?.url : undefined
  const cta = hero?.cta
  const bannerImg = typeof hero.bannerImage === 'object' ? hero.bannerImage?.url : undefined
  const bannerLinkPrimary = hero?.bannerLinkPrimary
  const bannerLinkSecondary = hero?.bannerLinkSecondary

  const nowISO = new Date().toISOString()
  let events: any[] = []
  try {
    const res = await payload.find({
      collection: 'events',
      depth: 1,
      limit: 3,
      sort: 'end',
      where: {
        or: [
          { start: { greater_than: nowISO } },
          { end: { greater_than: nowISO } },
        ],
      },
    } as any)
    events = (res as any)?.docs ?? []
  } catch {
    events = []
  }

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        {heroImg && (
          <Image
            src={heroImg}
            fill
            alt={hero?.title ?? 'Hero image'}
            className="hero__img"
            priority
          />
        )}
        <div className="hero__overlay"></div>
        <div className="hero__content">
          {hero?.title && <h1 className="hero__title">{hero.title}</h1>}
          {hero?.subtitle && <p className="hero__subtitle">{hero.subtitle}</p>}
          {cta?.label && cta?.href && (
            <a className="btn btn--primary" href={cta.href}>{cta.label}</a>
          )}
        </div>
      </section>

      {/* BANNER (image left, content right) */}
      <section className="banner">
        {bannerImg && (
          <div className="banner__image">
            <Image
              src={bannerImg}
              alt={'Banner image'}
              width={600}
              height={400}
            />
          </div>
        )}
        <div className="banner__content">
          {hero?.bannerContent && (
            <div className="prose">
              <RichText data={hero.bannerContent} />
            </div>
          )}
        
        {/* Buttons */}
        <div className="banner__actions">
          {bannerLinkPrimary?.label && bannerLinkPrimary?.href && (
            <a className="btn btn--primary" href={bannerLinkPrimary.href}>
              {bannerLinkPrimary.label}
            </a>
          )}

          {bannerLinkSecondary?.label && bannerLinkSecondary?.href && (
            <a className="btn btn--secondary" href={bannerLinkSecondary.href}>
              {bannerLinkSecondary.label}
            </a>
          )}
        </div>
      </div>

      </section>

      {/* HOME EVENTS STRIP */}
      {events?.length > 0 && (
        <section className="home-events">
          <div className="home-events__inner">
            <h2 className="home-events__title">Upcoming Events</h2>

            <div className="home-events__grid">
              {events.map((ev, i) => {
                const start = toDate(ev.start || ev.startDate)
                const end = toDate(ev.end || ev.endDate)
                if (!start || isNaN(start.getTime())) return null

                const month = start.toLocaleString(undefined, { month: 'short' })
                const day = start.getDate()
                const startTime = fmtTime(start)
                const endTime = end && !isNaN(end.getTime()) ? fmtTime(end) : undefined

                // Try common shapes: image.url or imageUrl
                const img =
                  (typeof ev.image === 'object' ? ev.image?.url : undefined) ||
                  ev.imageUrl ||
                  undefined

                // Link preference: explicit url -> slug -> fallback /events
                const href =
                  ev.eventUrl ||
                  (ev.slug ? `/events/${ev.slug}` : '/events')

                return (
                  <a key={i} href={href} className="home-events__card">
                    <div className="home-events__media">
                      {img ? (
                        <Image
                          src={img}
                          alt={ev.title || ev.name || 'Event'}
                          fill
                          sizes="(max-width: 840px) 100vw, 33vw"
                        />
                      ) : (
                        <div className="home-events__media--placeholder" />
                      )}

                      {/* Date badge */}
                      <time
                        className="home-card__badge"
                        dateTime={start.toISOString()}
                        aria-label={`${month} ${day}`}
                      >
                        <span className="home-card__badge-month">{month}</span>
                        <span className="home-card__badge-day">{day}</span>
                      </time>
                    </div>

                    <div className="home-events__meta">
                      <h3 className="home-events__name">{ev.title || ev.name}</h3>
                      <div className="home-events__time">
                        <time dateTime={start.toISOString()}>{startTime}</time>
                        {endTime && (
                          <>
                            <span aria-hidden>&nbsp;–&nbsp;</span>
                            <time dateTime={end?.toISOString()}>{endTime}</time>
                          </>
                        )}
                      </div>
                    </div>
                  </a>
                )
              })}
            </div>

            <div className="home-events__cta">
              <Link className="btn btn--primary" href="/events">More Events</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
