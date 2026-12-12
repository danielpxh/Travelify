import React, { useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const KOFI_SCRIPT_SRC = 'https://storage.ko-fi.com/cdn/scripts/overlay-widget.js'

export default function DonationPage() {
    useEffect(() => {
        const drawWidget = () => {
            // @ts-ignore - injected by the Ko-fi overlay script
            if (typeof window === 'undefined' || !window.kofiWidgetOverlay) return
            // @ts-ignore
            window.kofiWidgetOverlay.draw('travelify', {
                'type': 'floating-chat',
                'floating-chat.donateButton.text': 'Support me',
                'floating-chat.donateButton.background-color': '#00b9fe',
                'floating-chat.donateButton.text-color': '#fff',
            })
        }

        // The Ko-fi script declares globals at the top level, so loading it more
        // than once throws "kofiWidgetOverlayConfig has already been declared".
        // Reuse the existing script tag if it is already on the page (e.g. after
        // a client-side navigation or a Strict Mode double-mount in dev).
        const existing = document.querySelector<HTMLScriptElement>(
            `script[src="${KOFI_SCRIPT_SRC}"]`
        )

        if (existing) {
            // @ts-ignore
            if (window.kofiWidgetOverlay) {
                drawWidget()
            } else {
                existing.addEventListener('load', drawWidget, { once: true })
            }
        } else {
            const script = document.createElement('script')
            script.src = KOFI_SCRIPT_SRC
            script.async = true
            script.addEventListener('load', drawWidget, { once: true })
            document.body.appendChild(script)
        }

        // The floating button must only appear on this page. The Ko-fi script
        // globals cannot be cleanly re-declared, so we keep the <script> but
        // remove the rendered widget DOM when leaving /donate. It is re-drawn
        // by drawWidget() the next time this page mounts.
        return () => {
            document
                .querySelectorAll(
                    '#kofi-widget-overlay, .floatingchat-container-wrap, .floatingchat-container-wrap-mobi, .floating-chat-kofi-popup-iframe'
                )
                .forEach((el) => el.remove())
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
                        Or{" "}
                        <a
                            href="https://ko-fi.com/travelify"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 underline"
                        >
                            here
                        </a>
                        !
                        <br />
                        Once again, thank you for your generosity!
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
