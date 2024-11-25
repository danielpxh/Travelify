import React, { useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function DonationPage() {
    useEffect(() => {
        const script = document.createElement('script')
        script.src = 'https://storage.ko-fi.com/cdn/scripts/overlay-widget.js'
        script.async = true
        document.body.appendChild(script)

        script.onload = () => {
            // @ts-ignore
            window.kofiWidgetOverlay.draw('travelify', {
                'type': 'floating-chat',
                'floating-chat.donateButton.text': 'Support me',
                'floating-chat.donateButton.background-color': '#00b9fe',
                'floating-chat.donateButton.text-color': '#fff'
            })
        }

        return () => {
            document.body.removeChild(script)
        }
    }, [])

    return (
        <div className="container mx-auto mt-28 mb-40">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold">Support Travelify</CardTitle>
                    <CardDescription>Help us continue to provide great travel experiences</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="mb-4">
                        Your support helps us maintain and improve Travelify, ensuring we can continue to offer
                        the best AI-powered travel planning experience. Every contribution, no matter the size,
                        makes a difference.
                    </p>
                    <p className="mb-4">
                        By donating, you&apos;re not just supporting a platform; you&apos;re investing in the future of
                        travel planning and helping fellow travelers around the world.
                    </p>
                    <p className="font-semibold">
                        Click the &quot;Support me&quot; button in the bottom left corner to make a donation through Ko-fi.
                        Or <a href="https://ko-fi.com/travelify" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">here</a>!<div className="
                        "></div>
                        <br></br>
                        Once again, thank you for your generosity!
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}