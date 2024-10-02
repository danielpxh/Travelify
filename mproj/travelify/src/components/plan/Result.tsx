import { useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import AITravelTips from './TravelTips'

interface TravelRecommendation {
    id: number
    name: string
    description: string
}

export default function ResultsPage() {
    const searchParams = useSearchParams()
    const destination = searchParams.get('destination')
    const [recommendations, setRecommendations] = useState<TravelRecommendation[]>([])

    useEffect(() => {
        // In a real application, this would be an API call to get recommendations
        // based on the destination and user preferences
        const fetchRecommendations = async () => {
            // Simulating API call
            const mockRecommendations = [
                { id: 1, name: 'Popular Attraction 1', description: 'A must-visit place in ' + destination },
                { id: 2, name: 'Local Restaurant', description: 'Try the local cuisine here' },
                { id: 3, name: 'Hidden Gem', description: 'Off the beaten path, but worth it' },
            ]
            setRecommendations(mockRecommendations)
        }

        if (destination) {
            fetchRecommendations()
        }
    }, [destination])

    return (
        <div className="container mx-auto mt-10">
            <h1 className="text-3xl font-bold mb-6">Travel Recommendations for {destination}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recommendations.map((rec) => (
                    <Card key={rec.id}>
                        <CardHeader>
                            <CardTitle>{rec.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>{rec.description}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
            <AITravelTips destination={destination || ''} />
        </div>
    )
}