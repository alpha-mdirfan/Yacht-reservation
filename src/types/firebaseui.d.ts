declare module 'firebaseui' {
  export namespace auth {
    class AuthUI {
      constructor(auth: any);
      static getInstance(): AuthUI | null;
      start(element: string | HTMLElement, config: auth.Config): void;
      reset(): void;
      delete(): Promise<void>;
    }

    enum CredentialHelper {
      NONE = 'none'
    }

    type Callbacks = {
      signInSuccessWithAuthResult?: (authResult: any, redirectUrl?: string) => boolean;
      signInFailure?: (error: any) => any;
      uiShown?: () => void;
    };

    type SignInOption =
      | { provider: string; requireDisplayName?: boolean }
      | string;

    type Config = {
      signInFlow?: 'popup' | 'redirect';
      signInSuccessUrl?: string;
      credentialHelper?: CredentialHelper;
      callbacks?: Callbacks;
      signInOptions?: SignInOption[];
    };
  }
}
