// Runs in the browser before the app starts.
import { watchForErrors } from '@/lib/monitoring/client';

watchForErrors();
