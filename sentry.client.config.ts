// This file configures the initialization of Sentry on the client.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';

Sentry.init({
	dsn: 'https://e0ceb666434fac28fc8ee9b21d3445de@o4509016249401344.ingest.de.sentry.io/4509016260804688',
	integrations: [Sentry.replayIntegration()],
	tracesSampleRate: 0.1,
	replaysSessionSampleRate: 0.05,
	replaysOnErrorSampleRate: 0.5,
	debug: false,
});
