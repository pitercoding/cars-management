import { environment } from '../../environments/environment';

export interface DemoAccount {
  username: string;
  password: string;
}

/**
 * The public demo account, or null when the environment does not define one.
 * The password is not a secret: it is published in the README so anyone can try the app.
 */
export const demoAccount: DemoAccount | null =
  (environment as { DEMO_ACCOUNT?: DemoAccount }).DEMO_ACCOUNT ?? null;
