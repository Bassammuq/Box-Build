import { NextResponse, after } from "next/server";
import { sendContactNotification } from "@/lib/email/notify";
import { validateContactPayload } from "@/lib/contact-validation";
import { submitContactMessage } from "@/lib/data/queries";

export async function POST(request: Request) {
  try {
    const json: unknown = await request.json();
    if (!json || typeof json !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid form data." },
        { status: 400 }
      );
    }

    const body = json as Record<string, unknown>;
    const result = validateContactPayload(
      {
        fullName: String(body.fullName ?? ""),
        email: String(body.email ?? ""),
        phone: String(body.phone ?? ""),
        serviceRequired: String(body.serviceRequired ?? ""),
        projectDetails: String(body.projectDetails ?? ""),
      },
      {
        fullNameRequired: "Full name is required.",
        fullNameInvalid: "Enter a valid full name.",
        emailRequired: "Email is required.",
        emailInvalid: "Enter a valid email address.",
        phoneInvalid: "Enter a valid phone number with country code.",
        serviceRequired: "Please select a service.",
        projectDetailsRequired: "Project details are required.",
        projectDetailsMin: "Please provide at least 20 characters of detail.",
      }
    );

    if (!result.ok) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid form data.",
          fieldErrors: result.errors,
        },
        { status: 400 }
      );
    }

    const { fullName, email, phone, serviceRequired, projectDetails } =
      result.data;

    const stored = await submitContactMessage({
      full_name: fullName,
      email,
      phone: phone?.trim() || null,
      service_required: serviceRequired,
      project_details: projectDetails,
    });

    if (!stored.success) {
      return NextResponse.json(
        { success: false, error: stored.error },
        { status: 500 }
      );
    }

    // Email the admin after the response is sent, so the visitor never waits on
    // SMTP and a mail failure can never fail the form submission.
    after(async () => {
      await sendContactNotification({
        fullName,
        email,
        phone,
        service: serviceRequired,
        projectDetails,
      });
    });

    return NextResponse.json({ success: true, id: stored.id });
  } catch {
    return NextResponse.json(
      { success: false, error: "Server error." },
      { status: 500 }
    );
  }
}
