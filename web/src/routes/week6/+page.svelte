<script lang="ts">
  import ResourceList from '../../lib/week6/ResourceList.svelte';
  import { isResourceList } from '../../lib/week6/resource';
  import type { Resource } from '../../lib/week6/resource';

  type LoadState = 'idle' | 'loading' | 'ready' | 'empty' | 'error';
  type ErrorKind = 'http' | 'network' | 'invalid-data' | null;

  let loadState: LoadState = $state('idle');
  let resources: Resource[] = $state([]);
  let errorKind: ErrorKind = $state(null);
  let errorMessage = $state('');

  async function loadResources() {
    loadState = 'loading';
    errorKind = null;
    errorMessage = '';

    try {
      const response = await fetch('/week6/resources.json');

      if (!response.ok) {
        loadState = 'error';
        errorKind = 'http';
        errorMessage = `โหลดข้อมูลไม่สำเร็จ (HTTP ${response.status})`;
        resources = [];
        return;
      }

      const data: unknown = await response.json();

      if (!isResourceList(data)) {
        loadState = 'error';
        errorKind = 'invalid-data';
        errorMessage = 'ข้อมูลที่ได้รับไม่ถูกต้องตามรูปแบบที่กำหนด';
        resources = [];
        return;
      }

      resources = data;
      loadState = data.length === 0 ? 'empty' : 'ready';
    } catch {
      loadState = 'error';
      errorKind = 'network';
      errorMessage = 'เชื่อมต่อไม่ได้ กรุณาตรวจสอบเครือข่าย';
      resources = [];
    }
  }
</script>

<main class="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
  <header class="border-b border-slate-200 pb-4">
    <h1 class="text-2xl font-bold text-slate-900">รายการสินค้า</h1>
  </header>

  <div>
    <button
      class="rounded-lg bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
      onclick={loadResources}
      disabled={loadState === 'loading'}
    >
      {loadState === 'error' ? 'ลองอีกครั้ง' : 'โหลดรายการ'}
    </button>
  </div>

  {#if loadState === 'idle'}
    <p class="text-slate-600">กรุณากดปุ่ม “โหลดรายการ” เพื่อแสดงรายการสินค้า</p>
  {:else if loadState === 'loading'}
    <p class="text-indigo-700" aria-live="polite">กำลังโหลด...</p>
  {:else if loadState === 'error'}
    <div
      class="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
      role="alert"
      data-error-kind={errorKind}
    >
      <p class="font-medium">{errorMessage}</p>
    </div>
  {:else if loadState === 'empty' || loadState === 'ready'}
    <ResourceList items={resources} emptyText="ไม่พบรายการ" />
  {/if}
</main>