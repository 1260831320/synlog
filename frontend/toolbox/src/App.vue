<template>
  <RouterView v-slot="{ Component, route }">
    <Transition name="route-stage" mode="out-in" appear>
      <component :is="Component" :key="route.fullPath" />
    </Transition>
  </RouterView>
</template>
