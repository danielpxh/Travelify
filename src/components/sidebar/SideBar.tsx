import { ChevronFirst, ChevronLast, MoreVertical } from 'lucide-react';
import { useContext, createContext, useState, ReactNode } from "react"
import Image from 'next/image';

interface SideBarProps {
    children: ReactNode;
}

export default function SideBar({ children }: SideBarProps) {
    const [expanded, setExpanded] = useState(true)

    return (
        <aside className="h-screen">
            <nav className="flex flex-col h-full bg-white border-r shadow-sm">
                <div className="p-4 pb-2 flex justify-between items-center">
                    <Image src="https://img.logoipsum/243.svg" className="w-32" alt="Travelify Logo" />
                    <button className="p-2 rounded-lg bg-gray-50 hover:bg-gray-100">
                        <ChevronFirst size={24} />
                    </button>
                </div>

                <ul className="flex-1 px-3">{children}</ul>

                <div className="flex border-t p-3">
                    <Image src="https://ui-avatars.com/api/?background=c7d2fe&color=3730a3&bold=true"
                        className="w-12 h-12 rounded-full"
                        alt="Travelify Logo" />
                </div>

                <div className={`flex justify-between items-center overflow-hidden transition-all ${expanded ? "w-52 ml-3" : "w-0"}`}>

                </div>
            </nav>
        </aside>
    )
}