import { useState } from 'react'
import { useCompletion } from 'ai/react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface AITravelTipsProps {
    destination: string
}

export default function AITravelTips({ destination }: AITravelTipsProps) {
    const [tipType, setTipType] = useState<'cultural' | 'food' | 'activities'>('cultural')

    const { complete, completion, isLoading } = useCompletion({
        api: '/api/generate-tip',
    })

    const generateTip = () => {
        complete(`Generate a ${tipType} tip for ${destination}`)
    }

    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>AI Travel Tips</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex space-x-2 mb-4">
                    <Button onClick={() => setTipType('cultural')} variant={tipType === 'cultural' ? 'default' : 'outline'}>Cultural</Button>
                    <Button onClick={() => setTipType('food')} variant={tipType === 'food' ? 'default' : 'outline'}>Food</Button>
                    <Button onClick={() => setTipType('activities')} variant={tipType === 'activities' ? 'default' : 'outline'}>Activities</Button>
                </div>
                <Button onClick={generateTip} disabled={isLoading}>Generate Tip</Button>
                {completion && (
                    <p className="mt-4">{completion}</p>
                )}
            </CardContent>
        </Card>
    )
}