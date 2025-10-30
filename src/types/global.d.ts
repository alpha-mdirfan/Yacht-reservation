export {};

declare global {
  interface Window {
    __firebaseui?: any;
    __authProject?: () => any;
    __authMethods?: (email: string) => Promise<string[]>;
  }
}
