import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Helper function to fetch related images from an external API
const fetchRelatedImages = async (location: string) => {
  const apiKey = process.env.IMAGE_API_KEY!;
  const apiUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(location)}&client_id=${apiKey}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();
    return data.results.slice(0, 9).map((image: any) => image.urls.small);
  } catch (error) {
    console.error("Error fetching images:", error);
    return [];
  }
};

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const keywords = [
      "Malaysia",
      "Kuala Lumpur",
      "Penang",
      "Langkawi",
      "Malaysian",
      "Borneo",
      "Malacca",
      "Johor",
      "Sabah",
      "Sarawak",
      "Perlis",
      "Kedah",
      "Kelantan",
      "Terengganu",
      "Pahang",
      "Selangor",
      "Negeri Sembilan",
      "Melaka",
      "Perak",
      "Ipoh",
      "Seri Kembangan",
      "Cyberjaya",
      "Puchong",
      "Subang Jaya",
      "Petaling Jaya",
      "Ampang",
      "Kajang",
      "Bangi",
      "Rawang",
      "Klang",
      "Semenyih",
      "Nilai",
      "Port Klang",
      "Putrajaya",
      "Cheras",
      "Damansara",
      "Kepong",
      "Sungai Buloh",
      "Bandar Utama",
      "Kota Damansara",
      "Sentul",
      "Wangsa Maju",
      "Setapak",
      "Gombak",
      "Segambut",
      "Cameron Highlands",
      "Genting Highlands",
      "Redang",
      "Tioman",
      "Perhentian",
      "Putrajaya",
      "Labuan",
      "Taman Negara",
      "Mount Kinabalu",
      "George Town",
      "Alor Setar",
      "Kota Bharu",
      "Kuala Terengganu",
      "Kuantan",
      "Shah Alam",
      "Seremban",
      "Taiping",
      "Miri",
      "Sibu",
      "Sandakan",
      "Tawau",
      "Batu Caves",
      "Bukit Bintang",
      "Petronas Towers",
      "Sunway Lagoon",
      "Legoland Malaysia",
      "Desaru Coast",
      "Gunung Mulu",
      "Semporna",
      "Sipadan",
      "Mabul",
      "Kundasang",
      "Fraser's Hill",
      "Bukit Tinggi",
      "Sekinchan",
      "Pulau Pangkor",
      "Pulau Kapas",
      "Pulau Sibu",
      "Pulau Aur",
      "Pulau Rawa",
      "Pulau Tenggol",
      "Pulau Layang-Layang",
      "Pulau Mataking",
      "Pulau Pom Pom",
      "Pulau Lankayan",
      "Pulau Mantanani",
      "Pulau Tiga",
      "Pulau Gaya",
      "Pulau Manukan",
      "Pulau Sapi",
      "Pulau Mamutik",
      "Pulau Sulug",
      "Pulau Besar",
      "Pulau Tengah",
      "Pulau Babi Besar",
      "Pulau Babi Tengah",
      "Pulau Babi Hujung",
      "Pulau Pemanggil",
      "Pulau Dayang",
      "Pulau Tinggi",
      "Pulau Kukup",
      "Pulau Pisang",
      "Pulau Ubin",
      "Pulau Tekong",
      "Pulau Semakau",
      "Pulau Hantu",
      "Pulau Sudong",
      "Pulau Senang",
      "Pulau Pawai",
      "Pulau Satumu",
      "Pulau Biola",
      "Pulau Jong",
      "Pulau Sebarok",
      "Pulau Sakijang Bendera",
      "Pulau Sakijang Pelepah",
      "Pulau Serangoon",
      "Pulau Seletar",
      "Kuala Selangor",
      "Port Dickson",
      "Bukit Larut",
      "Endau-Rompin",
      "Kenyir Lake",
      "Belum Rainforest",
      "Penang Hill",
      "The Habitat Penang Hill",
      "Escape Penang",
      "Lost World of Tambun",
      "Bukit Tabur",
      "Sky Mirror",
      "Kuala Gandah Elephant Sanctuary",
      "Sepilok Orangutan Rehabilitation Centre",
      "Bako National Park",
      "Gunung Ledang",
      "Gunung Jerai",
      "Gunung Tahan",
      "Gunung Angsi",
      "Gunung Datuk",
      "Gunung Nuang",
      "Gunung Bunga Buah",
      "Gunung Pulai",
      "Gunung Lambak",
      "Gunung Belumut",
      "Gunung Arong",
      "Gunung Berembun",
      "Gunung Chamah",
      "Gunung Yong Belar",
      "Gunung Yong Yap",
      "Gunung Korbu",
      "Gunung Gayong",
      "Gunung Irau",
      "Gunung Batu Putih",
      "Gunung Bujang Melaka",
      "Gunung Benum",
      "Gunung Rajah",
      "Gunung Semanggol",
      "Gunung Stong",
      "Gunung Ayam",
      "Gunung Basor",
      "Gunung Rabong",
      "Gunung Ulu Sepat",
      "Gunung Bintang",
      "Gunung Inas",
      "Gunung Jerai",
      "Gunung Keriang",
      "Gunung Pulut",
      "Gunung Raya",
      "Gunung Mat Cincang",
      "Gunung Machinchang",
      "Gunung Matang",
      "Gunung Santubong",
      "Gunung Serapi",
      "Gunung Penrissen",
      "Gunung Pueh",
      "Gunung Gading",
      "Gunung Mulu",
      "Gunung Murud",
      "Gunung Api",
      "Gunung Benarat",
      "Gunung Buda",
      "Gunung Lumut",
      "Gunung Kinabalu",
      "Gunung Tambuyukon",
      "Gunung Trusmadi",
      "Bandar Sunway",
      "USJ",
      "Pandan Indah",
      "Taman Desa",
      "Bangsar",
      "Mont Kiara",
      "Sri Petaling",
      "Taman Tun Dr Ismail",
      "Desa ParkCity",
      "Ara Damansara",
      "Kelana Jaya",
      "SS2",
      "Damansara Heights",
      "Taman Melawati",
      "Bukit Jalil",
      "Seri Hartamas",
      "Desa Sri Hartamas",
      "Taman Seputeh",
      "Bandar Sri Damansara",
      "Setia Alam",
      "Shah Alam Section 13",
      "Kota Kemuning",
      "Denai Alam",
      "Bukit Rimau",
      "Alam Impian",
    ];

    const isRelatedToMalaysia = keywords.some((keyword) =>
      prompt.toLowerCase().includes(keyword.toLowerCase())
    );

    if (!isRelatedToMalaysia) {
      return NextResponse.json(
        { error: "Prompt must be related to Malaysia" },
        { status: 400 }
      );
    }

    // Get relevant images based on the prompt
    const relatedImages = await fetchRelatedImages(prompt);

    const enhancePrompt = (prompt: string) => {
      return `As a local Malaysian travel expert, please provide detailed advice about ${prompt}.
      Include specific recommendations, cultural insights, and practical tips where relevant.
      Consider local customs, weather, and current travel conditions.
      Format the response in a clear, easy-to-read manner with relevant details about locations, costs (in MYR), and best times to visit.
      Structure the response with clear sections using • bullets for better readability.`;
    };

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(enhancePrompt(prompt));
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({
      text,
      images: relatedImages,
    });
  } catch (error) {
    console.error("Error generating tip:", error);
    return NextResponse.json(
      { error: "Failed to generate tip" },
      { status: 500 }
    );
  }
}
