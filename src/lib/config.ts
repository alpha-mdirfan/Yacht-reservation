/**
 * @fileoverview Centralized configuration for application feature flags.
 * This file allows enabling or disabling major features of the platform
 * with a simple boolean toggle.
 */

export const featureFlags = {
  /**
   * Controls all features related to the Secondary Market.
   * If set to false:
   * - The "Mercado Secundario" tab will disappear from the dashboard.
   * - The option to "Poner a la Venta" an investment will be hidden.
   * - All related routes like /dashboard/mis-transacciones, /dashboard/comprar, etc.,
   *   will become inaccessible from the UI.
   */
  secondaryMarket: true,
};
