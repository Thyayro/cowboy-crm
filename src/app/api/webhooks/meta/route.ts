import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("hub.mode");
    const token = searchParams.get("hub.verify_token");
    const challenge = searchParams.get("hub.challenge");

    // O TOKEN deve ser configurado no painel do Meta Developers
    const VERIFY_TOKEN = process.env.META_VERIFY_TOKEN || "cowboy_crm_secret_token";

    if (mode && token) {
        if (mode === "subscribe" && token === VERIFY_TOKEN) {
            console.log("Meta Webhook verificado com sucesso!");
            return new NextResponse(challenge, { status: 200 });
        } else {
            return new NextResponse("Forbidden", { status: 403 });
        }
    }
    return new NextResponse("Bad Request", { status: 400 });
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        console.log("Novo lead recebido do Meta Ads:", JSON.stringify(body, null, 2));

        // Aqui integrariamos com o banco de dados (Supabase) ou Evolution API
        // para notificar o SDR instantaneamente.

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("Erro ao processar webhook do Meta:", err);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
