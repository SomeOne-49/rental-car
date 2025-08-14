type LogoName = 'hedeftakippro' | 'electrotaxi' | 'fletrax';

export const domainConfigs: Record<string, { logoname: LogoName }> = {
  localhost: {
    logoname: 'hedeftakippro'
  },
  'gps.taxielectro.com': {
    logoname: 'electrotaxi'
  },
  'web.fletrax.com': {
    logoname: 'fletrax'
  }
};

export const getDomainConfig = () => {
  const domain = window.location.hostname;
  return domainConfigs[domain] || { logoname: 'hedeftakippro' };
};
