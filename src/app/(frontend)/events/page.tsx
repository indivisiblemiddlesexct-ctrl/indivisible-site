import { getPayload } from 'payload'
import config from '@/payload.config'
import { RichText } from '@payloadcms/richtext-lexical/react';

import Event from '../components/Event';
export default async function EventsPage() {
    const payload = await getPayload({ config })
    const events_page = await payload.findGlobal({ slug: 'events-page', depth: 2 });
     
    const nowISO = new Date().toISOString()
    
    const events = await payload.find({
        collection: 'events',
        sort: 'end',
        limit: 50,
        where: {
            or: [
                { start: { greater_than: nowISO } },
                { end: { greater_than: nowISO } },
            ],
        },
    }); 
    
    return ( 
        <div className="events-page"> 
            {events_page?.body && (
                <div className="prose">
                <RichText data={(events_page as any).body} />
                </div>
            )}

                
            <section className="events-page__list">
            {events?.docs?.length ? (
                events.docs.map((event: any) => (
                    <Event
                    key={event.id}
                    name={event.name}
                    start={event.start}
                    end={event.end}
                    location={event.location}
                    description={event.description}
                    imageUrl={event.image?.url}
                    eventUrl={`/events/${event.slug}`} // <-- link to detail
                    />
                ))
                ) : (
                <p>
                    No upcoming events at this time. Please check back later!
                </p>
                )} 
            </section> 
        </div> ); }