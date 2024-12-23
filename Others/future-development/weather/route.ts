import { NextResponse } from "next/server";
import axios from "axios";

const OPENWEATHERMAP_API_KEY = process.env.OPENWEATHERMAP_API_KEY;
const OPENWEATHERMAP_API_URL =
  "https://api.openweathermap.org/data/2.5/weather";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get("city");

    if (!city) {
      return NextResponse.json(
        { error: "City parameter is required" },
        { status: 400 }
      );
    }

    const response = await axios.get(OPENWEATHERMAP_API_URL, {
      params: {
        q: city,
        appid: OPENWEATHERMAP_API_KEY,
        units: "metric",
      },
    });

    const weatherData = response.data;

    const processedData = {
      temperature: weatherData.main.temp,
      description: weatherData.weather[0].description,
      humidity: weatherData.main.humidity,
      windSpeed: weatherData.wind.speed,
      icon: `http://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`,
    };

    return NextResponse.json(processedData);
  } catch (error) {
    console.error("Error fetching weather data:", error);
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        return NextResponse.json(
          {
            error: "City not found. Please check the city name and try again.",
          },
          { status: 404 }
        );
      }
      return NextResponse.json(
        {
          error: `API Error: ${error.response?.data?.message || error.message}`,
        },
        { status: error.response?.status || 500 }
      );
    }
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching weather data" },
      { status: 500 }
    );
  }
}
