"use server"

import { createInstance, getQrCode, getConnectionState } from "@/lib/evolutionApi"

export async function createInstanceAction(instanceName: string) {
    try {
        const data = await createInstance(instanceName)
        return { success: true, data }
    } catch (error: any) {
        return { success: false, error: error.message }
    }
}

export async function getQrCodeAction(instanceName: string) {
    try {
        const data = await getQrCode(instanceName)
        return { success: true, data }
    } catch (error: any) {
        return { success: false, error: error.message }
    }
}

export async function getConnectionStateAction(instanceName: string) {
    try {
        const data = await getConnectionState(instanceName)
        return { success: true, data }
    } catch (error: any) {
        return { success: false, error: error.message }
    }
}
