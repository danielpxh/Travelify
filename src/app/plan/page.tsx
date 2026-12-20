"use client";

import React, { useEffect, useState } from "react";
import PlanPage from "@/components/plan/Plan";
import { ClipLoader } from "react-spinners";

export default function Planning() {
    const [isLoading, setIsLoading] = useState(false);


    return (
        <div className="flex flex-col flex-grow">
            {isLoading ? (
                <div className="flex justify-center items-center flex-grow">
                    <ClipLoader
                        className="items-center justify-center"
                        color="linear-gradient(to right, #3498db, #8e44ad)"
                        loading={isLoading}
                        size={50}
                    />
                </div>
            ) : (
                <main className="flex-grow">
                    <PlanPage />
                </main>
            )}
        </div>
    );
}
