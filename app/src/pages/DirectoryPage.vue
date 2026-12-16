<template>
  <q-page padding class="directory-page">
    <div class="row items-center justify-between q-mb-lg">
      <div><div class="text-h5 text-weight-bold">Справочники</div><div class="text-caption text-grey-7">Организации, отделы и должности</div></div>
      <q-btn color="primary" icon="add" label="Добавить" @click="openCreate" :disable="loading" />
    </div>
    <q-card flat bordered>
      <q-tabs v-model="tab" dense align="left" active-color="primary" indicator-color="primary" class="text-grey-7" @update:model-value="changeTab">
        <q-tab name="organizations" label="Организации"/><q-tab name="departments" label="Отделы"/><q-tab name="positions" label="Должности"/>
      </q-tabs>
      <q-separator/>
      <div class="row q-pa-md items-center"><q-input v-model="search" dense outlined clearable placeholder="Поиск по названию" class="col-12 col-sm-5"><template #prepend><q-icon name="search"/></template></q-input><q-toggle v-model="includeDeleted" label="Показать удалённые" color="primary" @update:model-value="load" /><q-space/><q-btn flat round icon="refresh" :loading="loading" @click="load" /></div>
      <q-table :rows="filteredRows" :columns="columns" row-key="id" :loading="loading" flat :pagination="{ rowsPerPage: 10 }" no-data-label="Записей пока нет">
        <template #body-cell-parent="props"><q-td :props="props">{{ parentName(props.row.parent_id) }}</q-td></template>
        <template #body-cell-organization="props"><q-td :props="props">{{ organizationName(props.row.organization_id) }}</q-td></template>
        <template #body-cell-deleted="props"><q-td :props="props"><q-badge v-if="props.row.deleted_at" color="negative">Удалена</q-badge><q-badge v-else color="positive">Активна</q-badge></q-td></template>
        <template #body-cell-actions="props"><q-td :props="props" class="text-right"><q-btn flat round dense icon="edit" color="primary" :disable="!!props.row.deleted_at" @click="openEdit(props.row)"><q-tooltip>Изменить</q-tooltip></q-btn><q-btn flat round dense icon="delete_outline" color="negative" :disable="!!props.row.deleted_at" @click="confirmRemove(props.row)"><q-tooltip>Удалить</q-tooltip></q-btn></q-td></template>
      </q-table>
    </q-card>

    <q-dialog v-model="dialog" persistent>
      <q-card style="width: 560px; max-width: 95vw">
        <q-card-section><div class="text-h6">{{ editing ? 'Редактировать запись' : 'Новая запись' }}</div></q-card-section>
        <q-card-section class="q-gutter-md">
          <q-input v-model="form.name" outlined autofocus label="Наименование *" maxlength="255" :rules="[v => !!v?.trim() || 'Укажите наименование']" />
          <template v-if="tab === 'organizations'"><q-input v-model="form.comment" outlined type="textarea" label="Комментарий" autogrow /></template>
          <template v-if="tab === 'departments'">
            <q-select v-model="form.organization_id" outlined emit-value map-options :options="organizationOptions" label="Организация *" option-label="label" option-value="value" />
            <q-select v-model="form.parent_id" outlined clearable emit-value map-options :options="parentOptions" label="Родительский отдел" option-label="label" option-value="value" />
            <q-input v-model="form.comment" outlined type="textarea" label="Комментарий" autogrow />
          </template>
          <q-banner v-if="error" rounded class="bg-red-1 text-negative">{{ error }}</q-banner>
        </q-card-section>
        <q-card-actions align="right"><q-btn flat label="Отмена" v-close-popup/><q-btn color="primary" label="Сохранить" :loading="saving" @click="save" /></q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar, type QTableColumn } from 'quasar';
import { directoryApi, type DirectoryRecord, type DirectoryType } from '../services/api';
const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const validTypes: DirectoryType[] = ['organizations', 'departments', 'positions'];
const initialType = validTypes.includes(route.params.type as DirectoryType) ? route.params.type as DirectoryType : 'organizations';
const tab = ref<DirectoryType>(initialType);
const rows = ref<DirectoryRecord[]>([]);
const organizations = ref<DirectoryRecord[]>([]);
const departments = ref<DirectoryRecord[]>([]);
const includeDeleted = ref(false);
const loading = ref(false); const saving = ref(false); const dialog = ref(false); const search = ref(''); const error = ref('');
const editing = ref<DirectoryRecord | null>(null);
const form = ref<{name:string; comment:string; organization_id:number|null; parent_id:number|null}>({ name:'', comment:'', organization_id:null, parent_id:null });
const columns = computed<QTableColumn[]>(() => {
  const base: QTableColumn[] = [{ name:'name', label:'Наименование', field:'name', align:'left', sortable:true }];
  if (tab.value === 'organizations') base.push({ name:'comment', label:'Комментарий', field:'comment', align:'left' });
  if (tab.value === 'departments') base.push({ name:'organization', label:'Организация', field:'organization_id', align:'left' }, { name:'parent', label:'Родительский отдел', field:'parent_id', align:'left' }, { name:'comment', label:'Комментарий', field:'comment', align:'left' });
  if (includeDeleted.value) base.push({ name:'deleted', label:'Статус', field:'deleted_at', align:'left' });
  base.push({ name:'actions', label:'Действия', field:'id', align:'right' }); return base;
});
const filteredRows = computed(() => rows.value.filter(r => `${r.name} ${r.comment || ''}`.toLowerCase().includes(search.value.toLowerCase())));
const organizationOptions = computed(() => organizations.value.map(o => ({ label:o.name, value:o.id })));
const parentOptions = computed(() => departments.value.filter(d => d.organization_id === form.value.organization_id && d.id !== editing.value?.id).map(d => ({ label:d.name, value:d.id })));
function parentName(id?: number|null) { return departments.value.find(d => d.id === id)?.name || '—'; }
function organizationName(id?: number) { return organizations.value.find(o => o.id === id)?.name || '—'; }
async function load() {
  loading.value = true; error.value = '';
  try {
    const [data, orgs, deps] = await Promise.all([directoryApi.list(tab.value, includeDeleted.value), directoryApi.list('organizations'), directoryApi.list('departments')]);
    rows.value = data; organizations.value = orgs; departments.value = deps;
  } catch (e) { $q.notify({ type:'negative', message:(e as Error).message }); }
  finally { loading.value = false; }
}
async function changeTab(value: DirectoryType) { tab.value = value; search.value = ''; await router.replace(`/directories/${value}`); await load(); }
function openCreate() { editing.value = null; error.value = ''; form.value = { name:'', comment:'', organization_id:organizations.value[0]?.id || null, parent_id:null }; dialog.value = true; }
function openEdit(row: DirectoryRecord) { editing.value = row; error.value = ''; form.value = { name:row.name, comment:row.comment || '', organization_id:row.organization_id || null, parent_id:row.parent_id || null }; dialog.value = true; }
async function save() {
  if (!form.value.name.trim()) { error.value = 'Укажите наименование'; return; }
  if (tab.value === 'departments' && !form.value.organization_id) { error.value = 'Выберите организацию'; return; }
  saving.value = true; error.value = '';
  const payload: any = { name:form.value.name.trim() };
  if (tab.value !== 'positions') payload.comment = form.value.comment.trim() || null;
  if (tab.value === 'departments') { payload.organization_id = form.value.organization_id; payload.parent_id = form.value.parent_id; }
  try {
    if (editing.value) await directoryApi.update(tab.value, editing.value.id, payload); else await directoryApi.create(tab.value, payload);
    dialog.value = false; $q.notify({ type:'positive', message:'Изменения сохранены' }); await load();
  } catch (e) { error.value = (e as Error).message; }
  finally { saving.value = false; }
}
function confirmRemove(row: DirectoryRecord) {
  $q.dialog({ title:'Удалить запись?', message:`«${row.name}» будет помечена удалённой и останется в базе данных.`, cancel:true, persistent:true }).onOk(async () => {
    try { await directoryApi.remove(tab.value, row.id); $q.notify({ type:'positive', message:'Запись удалена' }); await load(); }
    catch (e) { $q.notify({ type:'negative', message:(e as Error).message }); }
  });
}
watch(() => form.value.organization_id, (id) => { if (editing.value && id !== editing.value.organization_id) form.value.parent_id = null; });
watch(() => route.params.type, async (value) => {
  if (typeof value === 'string' && validTypes.includes(value as DirectoryType) && value !== tab.value) {
    tab.value = value as DirectoryType; search.value = ''; await load();
  }
});
onMounted(load);
</script>
