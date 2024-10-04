import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function TermsOfService() {
    return (
        <div className="container mx-auto px-4 py-8">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl font-bold">Terms of Service</CardTitle>
                    <CardDescription>Last updated: {new Date().toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none">
                    <h2>1. Acceptance of Terms</h2>
                    <p>By accessing or using Travelify&apos;s services, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any part of these terms, you may not use our services.</p>

                    <h2>2. Use of Service</h2>
                    <p>You agree to use Travelify&apos;s services only for lawful purposes and in accordance with these Terms of Service. You are prohibited from using the service in any way that could damage, disable, overburden, or impair Travelify&apos;s servers or networks.</p>

                    <h2>3. User Accounts</h2>
                    <p>To access certain features of Travelify, you may be required to create an account. You are responsible for maintaining the confidentiality of your account information and for all activities that occur under your account.</p>

                    <h2>4. Content</h2>
                    <p>You retain all rights to any content you submit, post or display on or through Travelify. By submitting, posting or displaying content, you grant Travelify a worldwide, non-exclusive, royalty-free license to use, reproduce, adapt, publish, translate and distribute such content.</p>

                    <h2>5. Termination</h2>
                    <p>Travelify reserves the right to terminate or suspend your account and access to the service at our sole discretion, without notice, for conduct that we believe violates these Terms of Service or is harmful to other users of the service, Travelify, or third parties, or for any other reason.</p>

                    <h2>6. Disclaimers</h2>
                    <p>Travelify&apos;s services are provided &quot;as is&quot; without any warranties, expressed or implied. Travelify does not warrant that the service will be uninterrupted or error-free.</p>

                    <h2>7. Limitation of Liability</h2>
                    <p>Travelify shall not be liable for any indirect, incidental, special, consequential or punitive damages resulting from your use of or inability to use the service.</p>

                    <h2>8. Changes to Terms</h2>
                    <p>Travelify reserves the right to modify or replace these Terms of Service at any time. It is your responsibility to check these Terms periodically for changes.</p>

                    <h2>9. Contact Information</h2>
                    <p>If you have any questions about these Terms, please contact us at legal@travelify.com.</p>

                    <p className="text-sm mt-8">Note: This Terms of Service is a basic template and may not cover all necessary aspects for your specific business. It is crucial to have this document reviewed and customized by a legal professional to ensure it adequately protects your business and complies with all applicable laws and regulations.</p>
                </CardContent>
            </Card>
        </div>
    )
}