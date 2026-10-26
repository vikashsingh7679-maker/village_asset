export function getSupabaseEnvironment(config) {
  return {
    url: config.supabaseUrl,
    publishableKeys: { default: config.supabasePublishableKey },
    secretKeys: {},
    jwks: new URL(config.supabaseJwksUrl || `${config.supabaseUrl}/auth/v1/.well-known/jwks.json`),
  };
}
