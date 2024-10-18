"use client"

import { useState } from 'react'
import Image from 'next/image'
import { useCompletion } from 'ai/react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Loader2, MapPin, Calendar, DollarSign, Compass, Tag, Search, Plane } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

interface Destination {
    name: string
    description: string
    attractions: string[]
    image: string
    bestTimeToVisit: string
    estimatedBudget: string
}

export default function Plan() {
    const [destination, setDestination] = useState('')
    const [searchResults, setSearchResults] = useState<Destination[]>([])
    const [preferences, setPreferences] = useState({
        travelStyle: 'relaxed',
        budget: 'medium',
        interests: ''
    })
    const [loading, setLoading] = useState(false)
    const { toast } = useToast()

    const { complete, completion, isLoading: isTipLoading } = useCompletion({
        api: '/api/generate-tip'
    })

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!destination) {
            toast({
                title: "Error",
                description: "Please enter a destination in Malaysia.",
                variant: "destructive"
            })
            return
        }
        setLoading(true)
        try {
            const response = await fetch(`/api/malaysia-destinations?search=${encodeURIComponent(destination)}`)
            if (!response.ok) throw new Error('Failed to fetch destinations')
            const data = await response.json()
            setSearchResults(data)
            if (data.length > 0) {
                await generateTip(data[0].name)
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to fetch destinations. Please try again.",
                variant: "destructive"
            })
        } finally {
            setLoading(false)
        }
    }

    const generateTip = async (destinationName: string) => {
        const prompt = `Generate a travel tip for ${destinationName}, Malaysia. 
    Travel style: ${preferences.travelStyle}. 
    Budget: ${preferences.budget}. 
    Interests: ${preferences.interests}.`
        await complete(prompt)
    }

    const handlePreferenceChange = (key: string, value: string) => {
        setPreferences(prev => ({ ...prev, [key]: value }))
    }

    return (
        <div className="container mx-auto p-4 space-y-8">
            <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                <CardHeader>
                    <CardTitle className="text-4xl font-bold">Plan Your Malaysian Adventure</CardTitle>
                    <CardDescription className="text-lg text-white/80">Discover the wonders of Malaysia with our AI-powered travel planner</CardDescription>
                </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center"><Compass className="mr-2" /> Travel Preferences</CardTitle>
                        <CardDescription>Customize your journey to match your style</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-6">
                            <div>
                                <Label className="text-lg">Travel Style</Label>
                                <RadioGroup
                                    defaultValue={preferences.travelStyle}
                                    onValueChange={(value) => handlePreferenceChange('travelStyle', value)}
                                    className="flex space-x-4 mt-2"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="relaxed" id="relaxed" />
                                        <Label htmlFor="relaxed">Relaxed</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="adventurous" id="adventurous" />
                                        <Label htmlFor="adventurous">Adventurous</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                            <div>
                                <Label className="text-lg">Budget</Label>
                                <RadioGroup
                                    defaultValue={preferences.budget}
                                    onValueChange={(value) => handlePreferenceChange('budget', value)}
                                    className="flex space-x-4 mt-2"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="budget" id="budget" />
                                        <Label htmlFor="budget">Budget</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="medium" id="medium" />
                                        <Label htmlFor="medium">Medium</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="luxury" id="luxury" />
                                        <Label htmlFor="luxury">Luxury</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                            <div>
                                <Label htmlFor="interests" className="text-lg">Interests</Label>
                                <Textarea
                                    id="interests"
                                    value={preferences.interests}
                                    onChange={(e) => handlePreferenceChange('interests', e.target.value)}
                                    placeholder="e.g., history, food, nature (comma-separated)"
                                    className="mt-2"
                                />
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center"><Search className="mr-2" /> Find Your Destination</CardTitle>
                        <CardDescription>Explore the diverse locations Malaysia has to offer</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSearch} className="space-y-4">
                            <div>
                                <Label htmlFor="destination" className="text-lg">Destination</Label>
                                <Input
                                    id="destination"
                                    placeholder="Enter destination in Malaysia"
                                    value={destination}
                                    onChange={(e) => setDestination(e.target.value)}
                                    className="mt-2"
                                />
                            </div>
                            <Button type="submit" disabled={loading} className="w-full">
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plane className="mr-2 h-4 w-4" />}
                                {loading ? 'Searching...' : 'Explore Destination'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>

            {searchResults.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center"><MapPin className="mr-2" /> Discover {searchResults[0].name}</CardTitle>
                        <CardDescription>Uncover the beauty and excitement of your chosen destination</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs defaultValue="overview" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="attractions">Attractions</TabsTrigger>
                                <TabsTrigger value="tips">Travel Tips</TabsTrigger>
                            </TabsList>
                            <TabsContent value="overview">
                                <div className="grid md:grid-cols-2 gap-4 mt-4">
                                    <Image src={searchResults[0].image} alt={searchResults[0].name} width={500} height={256} className="w-full h-64 object-cover rounded-lg" />
                                </div>
                                <div className="space-y-4">
                                    <p>{searchResults[0].description}</p>
                                    <div className="flex items-center">
                                        <Calendar className="mr-2" />
                                        <span>Best time to visit: {searchResults[0].bestTimeToVisit}</span>
                                    </div>
                                    <div className="flex items-center">
                                        <DollarSign className="mr-2" />
                                        <span>Estimated budget: {searchResults[0].estimatedBudget}</span>
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value="attractions">
                                <ScrollArea className="h-[300px] mt-4">
                                    <ul className="space-y-4">
                                        {searchResults[0].attractions.map((attraction, index) => (
                                            <li key={index} className="flex items-start">
                                                <Badge variant="outline" className="mr-2">{index + 1}</Badge>
                                                <span>{attraction}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </ScrollArea>
                            </TabsContent>
                            <TabsContent value="tips">
                                {completion ? (
                                    <div className="mt-4 space-y-4">
                                        <p>{completion}</p>
                                        <Button onClick={() => generateTip(searchResults[0].name)} disabled={isTipLoading}>
                                            {isTipLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                            {isTipLoading ? 'Generating...' : 'Get Another Tip'}
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="mt-4">
                                        <Button onClick={() => generateTip(searchResults[0].name)} disabled={isTipLoading}>
                                            {isTipLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                            {isTipLoading ? 'Generating...' : 'Get AI Travel Tip'}
                                        </Button>
                                    </div>
                                )}
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            )
            }
        </div >
    )
}