interface EnergyData {
  name: string;
  consumption: number;
  renewable: number;
  perCapita: number;
  trend: string;
}

const mockEnergyData: { [key: string]: EnergyData } = {
  India: {
    name: 'India',
    consumption: 1560.0,
    renewable: 38,
    perCapita: 1122,
    trend: 'up',
  },
  'United States': {
    name: 'United States',
    consumption: 4050.0,
    renewable: 21,
    perCapita: 12154,
    trend: 'down',
  },
  China: {
    name: 'China',
    consumption: 8500.0,
    renewable: 28,
    perCapita: 6040,
    trend: 'up',
  },
  Germany: {
    name: 'Germany',
    consumption: 545.0,
    renewable: 46,
    perCapita: 6556,
    trend: 'down',
  },
};

export const fetchEnergyData = async (
  countries: string[]
): Promise<EnergyData[]> => {
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return countries.map((country) => {
    const data = mockEnergyData[country];
    if (!data) {
      return {
        name: country,
        consumption: Math.random() * 1000,
        renewable: Math.floor(Math.random() * 50),
        perCapita: Math.floor(Math.random() * 10000),
        trend: Math.random() > 0.5 ? 'up' : 'down',
      };
    }
    return data;
  });
};
