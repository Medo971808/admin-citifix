<template>
    <section class="min-h-screen lg:flex">

        <!-- Left Fixed Image -->
        <div class="hidden lg:block lg:w-1/2 fixed left-0 top-0 h-screen">
            <NuxtImg src="/images/img-1.jpg" class="w-full h-full object-cover" alt="Auth Background" />
        </div>

        <!-- Right Section -->
        <div class="w-full lg:w-1/2 lg:ml-[50%] flex flex-col min-h-screen">

            <div class="flex justify-center pt-8">
                <NuxtImg src="/citiFix.svg" alt="Logo" class="w-20 h-auto" />
            </div>

            <div class="flex md:flex-1 items-center justify-center px-6 py-10">
                <slot />
            </div>

        </div>

    </section>
</template>

