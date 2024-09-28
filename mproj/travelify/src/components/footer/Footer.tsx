export default function Footer() {
    return (
        <footer className="bg-zinc-850 mt-auto">
            <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
                © {new Date().getFullYear()} Travelify. All rights reserved.
            </div>
        </footer>
    )
}

