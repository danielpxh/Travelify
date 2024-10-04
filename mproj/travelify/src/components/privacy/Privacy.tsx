import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function PrivacyPolicy() {
    return (
        <div className="container mx-auto px-4 py-8">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl font-bold">Privacy Policy</CardTitle>
                    <CardDescription>Last updated: {new Date().toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none">
                    <h2>1. Information We Collect</h2>
                    <p>We collect information you provide directly to us, such as when you create an account, make a booking, or contact us for support. This may include your name, email address, phone number, and payment information.</p>

                    <h2>2. How We Use Your Information</h2>
                    <p>We use the information we collect to provide, maintain, and improve our services, to process your transactions, to send you technical notices and support messages, and to communicate with you about products, services, offers, and events.</p>

                    <h2>3. Information Sharing and Disclosure</h2>
                    <p>We may share your information with third-party vendors, consultants, and other service providers who need access to such information to carry out work on our behalf. We may also release information when its release is appropriate to comply with the law or protect our rights.</p>

                    <h2>4. Data Retention</h2>
                    <p>We will retain your information for as long as your account is active or as needed to provide you services. We will retain and use your information as necessary to comply with our legal obligations, resolve disputes, and enforce our agreements.</p>

                    <h2>5. Security</h2>
                    <p>We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction.</p>

                    <h2>6. Your Rights</h2>
                    <p>You may update, correct or delete your account information at any time by logging into your online account or by contacting us. You may also request access to the personal data we hold about you and request that we correct, amend, delete or restrict the use of your personal data.</p>

                    <h2>7. Changes to this Policy</h2>
                    <p>We may change this privacy policy from time to time. If we make changes, we will notify you by revising the date at the top of the policy.</p>

                    <h2>8. Contact Us</h2>
                    <p>If you have any questions about this privacy policy, please contact us at privacy@travelify.com.</p>

                    <p className="text-sm mt-8">Note: This Privacy Policy is a basic template and may not cover all necessary aspects for your specific business. It is crucial to have this document reviewed and customized by a legal professional to ensure it adequately protects your users&apos; privacy and complies with all applicable laws and regulations, including GDPR if you have users in the European Union.</p>
                </CardContent>
            </Card>
        </div>
    )
}