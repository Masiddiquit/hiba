import 'server-only';
import { configuredAppOrigin } from './onboarding-validation';
export function appOrigin() {
  return configuredAppOrigin(process.env.HIBA_APP_URL, process.env.NODE_ENV === 'development');
}
