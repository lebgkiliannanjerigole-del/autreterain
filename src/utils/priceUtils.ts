import axios from 'axios';

export interface CryptoPrice {
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  image: string;
}

interface CoinGeckoResponse {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank?: number | null;
  fully_diluted_valuation?: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply?: number | null;
  max_supply?: number | null;
  ath: number;
  atl: number;
  ath_change_percentage: number;
  atl_change_percentage: number;
  ath_date: string;
  atl_date: string;
  roi?: {
    times: number;
    currency: string;
    percentage: number;
  } | null;
  last_updated: string;
}

const CACHE_DURATION = 60000; // 1 minute cache
let priceCache: Map<string, { data: CryptoPrice; timestamp: number }> = new Map();

export const fetchCryptoPrice = async (
  cryptoId: string,
  currency: string = 'usd'
): Promise<CryptoPrice | null> => {
  try {
    // Check cache first
    const cached = priceCache.get(cryptoId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }

    const response = await axios.get<CoinGeckoResponse>(
      `https://api.coingecko.com/api/v3/coins/${cryptoId}?localization=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
      {
        timeout: 10000,
      }
    );

    const data = response.data;
    const priceData: CryptoPrice = {
      symbol: data.symbol.toUpperCase(),
      name: data.name,
      current_price: data.current_price || 0,
      price_change_percentage_24h: data.price_change_percentage_24h || 0,
      market_cap: data.market_cap || 0,
      total_volume: data.total_volume || 0,
      image: data.image || '',
    };

    // Cache the result
    priceCache.set(cryptoId, { data: priceData, timestamp: Date.now() });
    return priceData;
  } catch (error) {
    console.error(`Error fetching price for ${cryptoId}:`, error);
    return null;
  }
};

export const fetchMultipleCryptoPrices = async (
  cryptoIds: string[],
  currency: string = 'usd'
): Promise<Map<string, CryptoPrice>> => {
  const results = new Map<string, CryptoPrice>();

  try {
    const response = await axios.get<CoinGeckoResponse[]>(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&ids=${cryptoIds.join(',')}&order=market_cap_desc&per_page=${cryptoIds.length}&page=1&sparkline=false`,
      {
        timeout: 10000,
      }
    );

    response.data.forEach((coin) => {
      const priceData: CryptoPrice = {
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        current_price: coin.current_price || 0,
        price_change_percentage_24h: coin.price_change_percentage_24h || 0,
        market_cap: coin.market_cap || 0,
        total_volume: coin.total_volume || 0,
        image: coin.image || '',
      };
      results.set(coin.id, priceData);
      // Cache individual results
      priceCache.set(coin.id, { data: priceData, timestamp: Date.now() });
    });

    return results;
  } catch (error) {
    console.error('Error fetching multiple crypto prices:', error);
    return results;
  }
};

export const clearPriceCache = () => {
  priceCache.clear();
};

// Fallback prices for when API is unavailable (MUST be updated regularly!)
export const getFallbackPrice = (symbol: string): number => {
  const fallbackPrices: Record<string, number> = {
    BTC: 43500,    // Bitcoin
    ETH: 2300,     // Ethereum
    LTC: 54,       // Litecoin (corrected from 75)
    SOL: 110,      // Solana
    XRP: 1.8,      // Ripple
    ADA: 0.92,     // Cardano
    DOGE: 0.15,    // Dogecoin
    USDT: 1.0,     // Tether
    USDC: 1.0,     // USD Coin
    BNB: 600,      // Binance Coin
  };
  return fallbackPrices[symbol.toUpperCase()] || 100;
};
