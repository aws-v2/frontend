<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToastStore } from '@/shared/store/toastStore'
import apiClient from '@/shared/api/apiClient' // adjust to your actual path

const router = useRouter()
const route = useRoute()
const toastStore = useToastStore()

const token = computed(() => (route.query.token as string) || '')

const newPassword = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const errorMessage = ref('')

const handleUpdate = async (e: Event) => {
    e.preventDefault()
    errorMessage.value = ''

    if (!token.value) {
        errorMessage.value = 'Reset link is invalid or missing. Please request a new one.'
        return
    }
    if (newPassword.value.length < 8) {
        errorMessage.value = 'Password must be at least 8 characters.'
        return
    }
    if (newPassword.value !== confirmPassword.value) {
        errorMessage.value = 'Passwords do not match.'
        return
    }

    loading.value = true
    try {
        await apiClient.post<any>('/auth/reset-password', {
            token: token.value,
            newPassword: newPassword.value,
            confirmPassword:confirmPassword.value
        })
        toastStore.addToast('Password has been reset successfully!', 'success')
        router.push('/login')
    } catch (err: any) {
        const msg =
            err?.response?.data?.message ||
            err?.message ||
            'Failed to reset password. The link may have expired.'
        errorMessage.value = msg
        toastStore.addToast(msg, 'error')
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="min-h-screen bg-[#fafafa] font-sans flex flex-col">
        <!-- Top bar -->
        <header class="bg-white border-b border-gray-200">
            <div class="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
                <div class="flex items-center gap-2 cursor-pointer" @click="router.push('/')">
                    <div class="w-8 h-8 bg-[#1e293b] text-[#ff9900] flex items-center justify-center font-bold">S</div>
                    <span class="text-[#1e293b] font-semibold text-lg">Serwin<span class="font-light">Sys</span></span>
                </div>
                <button
                    class="bg-[#ff9900] hover:bg-[#e68a00] text-white text-xs font-bold px-4 py-2 transition-colors"
                    @click="router.push('/login')">
                    Log in
                </button>
            </div>
        </header>

        <!-- Card -->
        <main class="flex-1 flex items-center justify-center p-6">
            <div class="w-full max-w-sm bg-white border-2 border-[#1e293b] p-8">
                <h1 class="text-2xl font-extrabold text-[#1e293b] uppercase tracking-tight">Reset Password</h1>
                <div class="w-10 h-1 bg-[#ff9900] mt-3 mb-8"></div>

                <form @submit="handleUpdate" class="space-y-5">
                    <div>
                        <label class="block text-[11px] font-bold text-[#1e293b] uppercase tracking-widest mb-2">
                            New password
                        </label>
                        <input
                            v-model="newPassword"
                            type="password"
                            required
                            minlength="8"
                            autocomplete="new-password"
                            placeholder="••••••••••••"
                            class="w-full bg-[#eef2ff] border border-transparent px-3 py-3 text-sm text-[#1e293b] outline-none focus:border-[#ff9900] focus:bg-white transition-colors" />
                    </div>

                    <div>
                        <label class="block text-[11px] font-bold text-[#1e293b] uppercase tracking-widest mb-2">
                            Confirm new password
                        </label>
                        <input
                            v-model="confirmPassword"
                            type="password"
                            required
                            autocomplete="new-password"
                            placeholder="••••••••••••"
                            class="w-full bg-[#eef2ff] border border-transparent px-3 py-3 text-sm text-[#1e293b] outline-none focus:border-[#ff9900] focus:bg-white transition-colors" />
                    </div>

                    <p v-if="errorMessage" class="text-sm text-red-600 border-l-4 border-red-500 bg-red-50 px-3 py-2">
                        {{ errorMessage }}
                    </p>

                    <button
                        type="submit"
                        :disabled="loading"
                        class="w-full py-3 bg-[#ff9900] hover:bg-[#e68a00] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-widest transition-colors">
                        {{ loading ? 'Updating...' : 'Update password' }}
                    </button>
                </form>

                <p class="text-center text-[11px] text-gray-600 mt-8">
                    Remember your password?
                    <router-link to="/login" class="text-blue-600 font-bold ml-1">Sign in</router-link>
                </p>
            </div>
        </main>

        <footer class="py-6 text-center text-[10px] text-gray-500 uppercase tracking-[0.3em] font-bold">
            &copy; 2026 Serwin Systems Inc.
        </footer>
    </div>
</template>