import { NextResponse } from "next/server";
import axios from "axios";

const EXCHANGERATE_API_KEY = process.env.EXCHANGERATE_API_KEY;
const EXCHANGERATE_API_URL = "https://v6.exchangerate-api.com/v6";

export async function GET(request: Request) {
  try {
    const response = await axios.get(
      `${EXCHANGERATE_API_URL}/${EXCHANGERATE_API_KEY}/latest/MYR`
    );

    const exchangeRates = response.data.conversion_rates;
    const processedRates = {
      USD: exchangeRates.USD,
      EUR: exchangeRates.EUR,
      GBP: exchangeRates.GBP,
      JPY: exchangeRates.JPY,
      AUD: exchangeRates.AUD,
    };

    return NextResponse.json(processedRates);
  } catch (error) {
    console.error("Error fetching exchange rates:", error);
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        { error: `API Error: ${error.response?.data?.error || error.message}` },
        { status: error.response?.status || 500 }
      );
    }
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching exchange rates" },
      { status: 500 }
    );
  }
}
