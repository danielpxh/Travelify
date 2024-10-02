import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"

export default function SearchInterface() {
    const [destination, setDestination] = useState('')
    const router = useRouter()

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        router.push(`/results?destination=${encodeURIComponent(destination)}`)
    }

    return (
        <Card className="w-full max-w-md mx-auto mt-10">
            <CardHeader>
                <CardTitle>AI Travel Guide</CardTitle>
                <CardDescription>Enter your destination to get personalized recommendations</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSearch} className="space-y-4">
                    <Input
                        type="text"
                        placeholder="Enter destination"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="w-full"
                    />
                    <Button type="submit" className="w-full">Search</Button>
                </form>
            </CardContent>
        </Card>
    )
}