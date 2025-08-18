
// This file is used to declare modules for packages that don't have types
// or to extend existing types.

declare module 'react-beautiful-dnd';
declare module 'react-joyride';
declare module 'latlon-geohash';

declare global {
  interface Window {
    recaptchaVerifier: any; // Use 'any' or a more specific type if you have one
    grecaptcha: any;
  }
}
