"use client";

import { XIcon, ChatIcon } from "@heroicons/react/outline";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{ text: string; isUser: boolean }[]>(
        []
    );
    const [inputMessage, setInputMessage] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputMessage.trim()) return;

        const userMessage = { text: inputMessage, isUser: true };
        setMessages((prev) => [...prev, userMessage]);
        setInputMessage("");

        try {
            const response = await fetch("/api/dialogflow", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: inputMessage }),
            });

            if (!response.ok) throw new Error("Failed to get response from bot");

            const data = await response.json();
            const botMessage = { text: data.response, isUser: false };
            setMessages((prev) => [...prev, botMessage]);
        } catch (error) {
            console.error("Error:", error);
            const errorMessage = {
                text: "Sorry, I encountered an error. Please try again.",
                isUser: false,
            };
            setMessages((prev) => [...prev, errorMessage]);
        }
    };

    return (
        <div className="fixed bottom-4 right-4 z-50">
            {isOpen ? (
                <Card className="w-80">
                    <CardHeader className="flex justify-between items-center">
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center">
                                <ChatIcon className="w-10 h-10 mr-2" />
                                <CardTitle className="text-sm">Travelify Support</CardTitle>
                            </div>
                            <Button variant="ghost" onClick={() => setIsOpen(false)} className="ml-5">
                                <XIcon className="w-5 h-5" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="h-96 overflow-y-auto">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`mb-2 ${msg.isUser ? "text-right" : "text-left"}`}
                            >
                                <span
                                    className={`inline-block p-2 rounded-lg ${
                                        msg.isUser
                                            ? "bg-blue-500 text-white"
                                            : "bg-gray-200 text-black"
                                    }`}
                                >
                                    {msg.text}
                                </span>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </CardContent>
                    <CardFooter>
                        <form onSubmit={sendMessage} className="flex w-full">
                            <Input
                                type="text"
                                placeholder="Type your message..."
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                className="flex-grow mr-2"
                            />
                            <Button type="submit">Send</Button>
                        </form>
                    </CardFooter>
                </Card>
            ) : (
                <Button onClick={() => setIsOpen(true)} className="flex items-center">
                    <ChatIcon className="w-5 h-5 mr-2" />
                    Chat with Travelify
                </Button>
            )}
        </div>
    );
};

export default ChatWidget;
