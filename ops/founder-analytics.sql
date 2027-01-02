-- Private operator aggregate read model. Run only on the Umami database with an authorized read-only principal.
-- Fixed scope, 30 rolling days, UTC daily buckets. No raw IDs returned. No joins to other websites.
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '5s';
WITH scope AS (
 SELECT event_id,session_id,event_name,event_type,created_at
 FROM website_event
 WHERE website_id='8ee1a8c0-d466-447f-b633-d09ac433a023'::uuid
   AND tag='production'
   AND url_path='/newyears27/'
   AND created_at >= now()-interval '30 days'
), props AS (
 SELECT s.event_id, max(d.string_value) FILTER (WHERE d.data_key='track' AND d.string_value IN ('01','02','03','04','05','06','07','08','09')) AS track,
 max(d.number_value) FILTER (WHERE d.data_key='seconds' AND d.number_value BETWEEN 1 AND 30 AND d.number_value=trunc(d.number_value)) AS seconds
 FROM scope s JOIN event_data d ON d.website_event_id=s.event_id AND d.website_id='8ee1a8c0-d466-447f-b633-d09ac433a023'::uuid
 GROUP BY s.event_id
), events AS (
 SELECT s.*,p.track,p.seconds FROM scope s LEFT JOIN props p USING(event_id)
), by_track AS (
 SELECT track,count(*) FILTER (WHERE event_name='track_play') AS qualified_plays,
 coalesce(sum(seconds) FILTER (WHERE event_name='listen_seconds'),0) AS listening_seconds,
 count(*) FILTER (WHERE event_name='track_finished') AS completions,
 count(*) FILTER (WHERE event_name='playback_error') AS errors,
 count(*) FILTER (WHERE event_name='track_downloaded') AS downloads
 FROM events WHERE track IS NOT NULL GROUP BY track
), daily AS (
 SELECT (created_at AT TIME ZONE 'UTC')::date AS day,
 count(*) FILTER (WHERE event_type=1) AS pageviews,
 count(distinct session_id) FILTER (WHERE event_name IN ('track_play','listen_seconds')) AS estimated_listener_sessions,
 count(*) FILTER (WHERE event_name='track_play' AND track IS NOT NULL) AS qualified_plays,
 coalesce(sum(seconds) FILTER (WHERE event_name='listen_seconds' AND track IS NOT NULL),0) AS listening_seconds
 FROM events GROUP BY 1
)
SELECT jsonb_build_object(
 'source','umami','coverage','opt-in; approximate sessions; rolling 30 days UTC',
 'asOf',now(),
 'pageviews',count(*) FILTER (WHERE event_type=1),
 'estimatedVisitorSessions',count(distinct session_id) FILTER (WHERE event_type=1),
 'estimatedListenerSessions',count(distinct session_id) FILTER (WHERE event_name IN ('track_play','listen_seconds') AND track IS NOT NULL),
 'activeListenerSessions5m',count(distinct session_id) FILTER (WHERE event_name IN ('track_play','listen_seconds') AND track IS NOT NULL AND created_at>=now()-interval '5 minutes'),
 'qualifiedPlays',count(*) FILTER (WHERE event_name='track_play' AND track IS NOT NULL),
 'listeningSeconds',coalesce(sum(seconds) FILTER (WHERE event_name='listen_seconds' AND track IS NOT NULL),0),
 'completions',count(*) FILTER (WHERE event_name='track_finished' AND track IS NOT NULL),
 'pwaInstallsConfirmed',count(*) FILTER (WHERE event_name='pwa_installed'),
 'standaloneLaunches',count(*) FILTER (WHERE event_name='standalone_launch'),
 'trackDownloads',count(*) FILTER (WHERE event_name='track_downloaded' AND track IS NOT NULL),
 'albumDownloads',count(*) FILTER (WHERE event_name='album_downloaded'),
 'merchInterest',count(*) FILTER (WHERE event_name='merch_interest'),
 'checkoutIntents',count(*) FILTER (WHERE event_name='checkout_intent'),
 'verifiedPurchases',null,
 'playbackErrors',count(*) FILTER (WHERE event_name='playback_error' AND track IS NOT NULL),
 'tracks',(SELECT coalesce(jsonb_agg(to_jsonb(by_track) ORDER BY qualified_plays DESC,track),'[]'::jsonb) FROM by_track),
 'daily',(SELECT coalesce(jsonb_agg(to_jsonb(daily) ORDER BY day),'[]'::jsonb) FROM daily)
) FROM events;
COMMIT;
