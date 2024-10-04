import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function CookiePolicy() {
    return (
        <div className="container mx-auto px-4 py-8">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl font-bold">Cookie Policy</CardTitle>
                    <CardDescription>Last updated: {new Date().toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none">
                    <h2>1. What are Cookies</h2>
                    <p>Cookies are small text files that are placed on your computer or mobile device when you visit a website. They are widely used to make websites work more efficiently and provide information to the owners of the site.</p>

                    <h2>2. How We Use Cookies</h2>
                    <p>We use cookies for a variety of reasons, including to:</p>
                    <ul>
                        <li>Understand and save user preferences for future visits.</li>
                        <li>Keep track of advertisements.</li>
                        <li>Compile aggregate data about site traffic and site interactions.</li>
                        <li>Enhance and personalize your user experience.</li>
                    </ul>

                    <h2>3. Types of Cookies We Use</h2>
                    <p>We use both session cookies, which expire when you close your browser, and persistent cookies, which stay on your device until you delete them or they expire. We use the following types of cookies:</p>
                    <ul>
                        <li>Essential cookies: These are cookies that are required for the operation of our website.</li>
                        <li>Analytical/performance cookies: These allow us to recognize and count the number of visitors and to see how visitors move around our website when they are using it.</li>
                        <li>Functionality cookies: These are used to recognize you when you return to our website.</li>
                        <li>Targeting cookies: These cookies record your visit to our website, the pages you have visited and the links you have followed.</li>
                    </ul>

                    <h2>4. Third-Party Cookies</h2>
                    <p>In addition to our own cookies, we may also use various third-party cookies to report usage statistics of the service, deliver advertisements on and through the service, and so on.</p>

                    <h2>5. Controlling Cookies</h2>
                    <p>You can control and/or delete cookies as you wish. You can delete all cookies that are already on your computer and you can set most browsers to prevent them from being placed. If you do this, however, you may have to manually adjust some preferences every time you visit a site and some services and functionalities may not work.</p>

                    <h2>6. Changes to This Cookie Policy</h2>
                    <p>We may update our Cookie Policy from time to time. We will notify you of any changes by posting the new Cookie Policy on this page.</p>

                    <h2>7. Contact Us</h2>
                    <p>If you have any questions about our Cookie Policy, please contact us at cookies@travelify.com.</p>

                    <p className="text-sm mt-8">Note: This Cookie Policy is a basic template and may not cover all necessary aspects for your specific business. It is crucial to have this document reviewed and customized by a legal professional to ensure it adequately informs your users and complies with all applicable laws and regulations, including GDPR if you have users in the European Union.</p>
                </CardContent>
            </Card>
        </div>
    )
}