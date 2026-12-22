<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/modules/auth/store/authStore'
import { useToastStore } from '@/shared/store/toastStore'
import PublicNavbar from '@/shared/components/PublicNavbar.vue'

const router = useRouter()
const authStore = useAuthStore()
const toastStore = useToastStore()

const email = ref('')
const password = ref('')
const isLoading = ref(false)

const handleLogin = async (e: Event) => {
    e.preventDefault()
    isLoading.value = true

    try {
        const response = await authStore.login({
            email: email.value,
            password: password.value
        })
        toastStore.addToast('Welcome back to Serwin Console', 'success')

        // Check if MFA is required for login using store values for reliability
        if (authStore.mfaRequired) {
            router.push({ name: 'mfa' })
        }
        // Otherwise go directly to dashboard as requested
        else {
            router.push({ name: 'dashboard' })
        }



    } catch (error: any) {
        toastStore.addToast(error.response?.data?.message || 'Authentication failed', 'error')
    } finally {
        isLoading.value = false
    }
}
</script>

<template>
    <div
        class="min-h-screen flex flex-col bg-white text-[#16191f] font-urbanist selection:bg-[#ff9900]/30 selection:text-[#16191f]">

        <PublicNavbar buttonText="Register" buttonLink="/register" />

        <!-- Spacer for fixed navbar -->
        <div class="h-20"></div>

        <main class="flex-1 flex items-center justify-center p-6 bg-[#fafafa]">
            <div class="w-full max-w-md">
                <!-- Login Card - Flat & Sharp -->
                <div class="bg-white border-2 border-[#232f3e] p-10 shadow-none">
                    <div class="mb-10 text-left">
                        <h2 class="text-3xl font-black text-[#232f3e] mb-4 tracking-tighter uppercase">Sign In</h2>
                        <div class="w-12 h-2 bg-[#ff9900]"></div>
                    </div>
                  <form @submit.prevent="handleLogin" id="login_form" class="space-y-8">
    <div class="space-y-3">
        <label for="email" class="text-[10px] font-black text-[#545b64] uppercase tracking-widest">
            Email Address
        </label>
        <input id="email" name="email" v-model="email" type="email" autocomplete="email"
            class="w-full bg-white border-2 border-[#eaeded] px-4 py-4 text-[#16191f] font-bold placeholder-[#879196] focus:outline-none focus:border-[#ff9900] transition-all rounded-none"
            placeholder="name@company.com" required>
    </div>

    <div class="space-y-3">
        <label for="password" class="text-[10px] font-black text-[#545b64] uppercase tracking-widest mb-0">
            Password
        </label>
        <input id="password" name="password" v-model="password" type="password"
            autocomplete="current-password"
            class="w-full bg-white border-2 border-[#eaeded] px-4 py-4 text-[#16191f] font-bold placeholder-[#879196] focus:outline-none focus:border-[#ff9900] transition-all rounded-none"
            placeholder="••••••••" required>
        <div class="text-right mt-2">
            <router-link to="/forgot-password"
                class="text-xs font-bold text-[#0073bb] hover:text-[#ff9900] transition-colors">
                Forgot password?
            </router-link>
        </div>
    </div>

    <!-- Login errors. Bind to whatever your handler/store exposes; `loginError` is a placeholder -->
    <p v-if="loginError" role="alert" class="text-sm font-bold text-red-600">{{ loginError }}</p>

    <button id="submit_login_btn" type="submit" :disabled="isLoading" :aria-busy="isLoading"
        class="w-full bg-[#ff9900] hover:bg-[#ec7211] text-white font-black py-4 transition-all rounded-none uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed">
        <span v-if="isLoading">Authenticating...</span>
        <span v-else>Log in</span>
    </button>

    <div class="relative py-2">
        <!-- unchanged "Or" divider -->
    </div>

    <button type="button" @click="authStore.loginWithGoogle"
        class="w-full bg-white border-2 border-[#232f3e] text-[#232f3e] font-black py-4 flex items-center justify-center gap-3 transition-all text-xs uppercase tracking-widest hover:bg-[#232f3e] hover:text-white rounded-none">
        <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <!-- unchanged paths -->
        </svg>
        Google Account
    </button>
</form>
                </div>

                <div class="mt-8 text-center text-sm font-bold text-[#545b64]">
                    Don't have an account?
                    <router-link to="/register"
                        class="text-[#0073bb] hover:text-[#ff9900] transition-colors underline decoration-2 underline-offset-4">Register
                        Now</router-link>
                </div>
            </div>
        </main>

        <footer class="py-10 bg-white border-t border-[#eaeded] text-center">
            <p class="text-[10px] text-[#879196] font-black uppercase tracking-[0.2em]">© 2026 SERWIN SYSTEMS INC.</p>
        </footer>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600;700;800;900&display=swap');

.font-urbanist {
    font-family: 'Urbanist', sans-serif;
}

.font-black {
    font-weight: 900;
}
</style>
