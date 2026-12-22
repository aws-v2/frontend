<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useOrgStore, type OrgSize } from '@/modules/org/store/orgStore'

const router = useRouter()
const orgStore = useOrgStore()

const sizes: OrgSize[] = ['1-10', '11-50', '51-200', '201-1000', '1000+']

const form = ref({
    name: '',
    slug: '',
    domain: '',
    description: '',
    size: '1-10' as OrgSize,
})

const slugTouched = ref(false)
const attempted = ref(false)
const submitting = ref(false)
const submitError = ref('')

// Only private users can found organizations
onMounted(() => {
    if (!orgStore.hasPersonal) router.replace('/org/dashboard')
})

const slugify = (s: string) =>
    s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)

// Keep the slug in sync with the name until the user edits it by hand
watch(() => form.value.name, (n) => {
    if (!slugTouched.value) form.value.slug = slugify(n)
})

const domainRe = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/

const errors = computed(() => {
    const e: Record<string, string> = {}
    const name = form.value.name.trim()
    const slug = form.value.slug
    const domain = form.value.domain.trim().toLowerCase()

    if (name.length < 2 || name.length > 60) e.name = 'Name must be 2 to 60 characters'
    if (slug.length < 3 || slug.length > 40 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
        e.slug = '3 to 40 characters: lowercase letters, numbers and single hyphens'
    if (domain && !domainRe.test(domain)) e.domain = 'Enter a valid domain, e.g. nextgengames.com'
    if (form.value.description.length > 200) e.description = 'Maximum 200 characters'
    return e
})

const showError = (field: string) => attempted.value && errors.value[field]

const inputClass = (field: string) => [
    'w-full px-4 py-3 bg-white border-2 text-xs font-bold text-[#232f3e] placeholder-[#879196] outline-none transition-colors',
    showError(field) ? 'border-red-500' : 'border-[#eaeded] focus:border-[#232f3e]',
]

const submit = async () => {
    attempted.value = true
    submitError.value = ''
    if (Object.keys(errors.value).length) return

    submitting.value = true
    try {
        const org = await orgStore.createOrganization({
            name: form.value.name.trim(),
            slug: form.value.slug,
            domain: form.value.domain.trim().toLowerCase(),
            description: form.value.description.trim(),
            size: form.value.size,
        })
        orgStore.setContext({ type: 'org', orgId: org.id })
        router.push('/org/dashboard')
    } catch (e: any) {
        submitError.value = e?.message ?? 'Could not create the organization. Please try again.'
    } finally {
        submitting.value = false
    }
}
</script>

<template>
    <div class="min-h-screen bg-[#fafafa] pt-28 pb-20 px-6 font-urbanist">
        <div class="max-w-3xl mx-auto">

            <button type="button" @click="router.push('/account')"
                class="mb-8 text-[10px] font-black uppercase tracking-widest text-[#879196] hover:text-[#232f3e] transition-colors">
                ← Back to account
            </button>

            <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter mb-2">
                Create <span class="text-[#ff9900]">organization</span>
            </h1>
            <p class="text-xs font-bold text-[#545b64] max-w-xl mb-10">
                You'll become the organization's admin. Resources your team creates belong to the organization,
                and their usage is billed to it.
            </p>

            <form @submit.prevent="submit" novalidate
                class="bg-white border-2 border-[#232f3e] p-8 md:p-10 relative overflow-hidden space-y-8">
                <div class="absolute top-0 right-0 w-2 h-full bg-[#ff9900]"></div>

                <!-- Name -->
                <div>
                    <label for="org_name" class="block text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2">
                        Organization name
                    </label>
                    <input id="org_name" v-model="form.name" type="text" maxlength="60" placeholder="NextGen Gaming"
                        :class="inputClass('name')" />
                    <p v-if="showError('name')" class="mt-2 text-[10px] font-bold text-red-600">{{ errors.name }}</p>
                </div>

                <!-- Slug -->
                <div>
                    <label for="org_slug" class="block text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2">
                        Slug
                    </label>
                    <input id="org_slug" v-model="form.slug" type="text" maxlength="40" placeholder="nextgen-gaming"
                        @input="slugTouched = true" :class="inputClass('slug')" />
                    <p v-if="showError('slug')" class="mt-2 text-[10px] font-bold text-red-600">{{ errors.slug }}</p>
                    <p v-else class="mt-2 text-[10px] font-bold text-[#879196]">
                        A unique, URL-safe identifier. It can't be changed lightly later.
                    </p>
                </div>

                <!-- Domain -->
                <div>
                    <label for="org_domain" class="block text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2">
                        Company domain <span class="text-[#879196] font-bold normal-case tracking-normal">(optional)</span>
                    </label>
                    <input id="org_domain" v-model="form.domain" type="text" placeholder="nextgengames.com"
                        :class="inputClass('domain')" />
                    <p v-if="showError('domain')" class="mt-2 text-[10px] font-bold text-red-600">{{ errors.domain }}</p>
                    <p v-else class="mt-2 text-[10px] font-bold text-[#879196]">
                        Ownership verification comes later.
                    </p>
                </div>

                <!-- Size -->
                <div>
                    <label for="org_size" class="block text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2">
                        Company size
                    </label>
                    <select id="org_size" v-model="form.size" :class="inputClass('size')">
                        <option v-for="s in sizes" :key="s" :value="s">{{ s }} people</option>
                    </select>
                </div>

                <!-- Description -->
                <div>
                    <label for="org_description" class="block text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2">
                        Description <span class="text-[#879196] font-bold normal-case tracking-normal">(optional)</span>
                    </label>
                    <textarea id="org_description" v-model="form.description" rows="3" maxlength="200"
                        placeholder="What does your organization do?" :class="inputClass('description')"></textarea>
                    <div class="mt-2 flex justify-between text-[10px] font-bold">
                        <span class="text-red-600">{{ showError('description') }}</span>
                        <span class="text-[#879196]">{{ form.description.length }}/200</span>
                    </div>
                </div>

                <p v-if="submitError" role="alert"
                    class="px-4 py-3 bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                    {{ submitError }}
                </p>

                <div class="flex items-center justify-end gap-4 pt-2">
                    <button type="button" @click="router.push('/account')"
                        class="px-6 py-3 border-2 border-[#eaeded] text-[10px] font-black uppercase tracking-widest text-[#545b64] hover:border-[#232f3e] hover:text-[#232f3e] transition-all">
                        Cancel
                    </button>
                    <button type="submit" id="submit_create_org" :disabled="submitting" :aria-busy="submitting"
                        class="px-8 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        {{ submitting ? 'Creating…' : 'Create organization' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>