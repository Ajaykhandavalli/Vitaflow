/**
 * ClickUp API Client
 * A comprehensive wrapper for the ClickUp API
 */

import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = 'https://api.clickup.com/api/v2';

class ClickUpClient {
  constructor(apiKey = process.env.CLICKUP_API_KEY) {
    if (!apiKey) {
      throw new Error('ClickUp API key is required. Set CLICKUP_API_KEY environment variable.');
    }

    this.client = axios.create({
      baseURL: BASE_URL,
      headers: {
        'Authorization': apiKey,
        'Content-Type': 'application/json'
      }
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      response => response,
      error => {
        const message = error.response?.data?.err || error.message;
        console.error(`ClickUp API Error: ${message}`);
        throw error;
      }
    );
  }

  // ==================== WORKSPACE / TEAM ====================

  async getTeams() {
    const response = await this.client.get('/team');
    return response.data.teams;
  }

  async getTeam(teamId) {
    const teams = await this.getTeams();
    return teams.find(t => t.id === teamId);
  }

  // ==================== SPACES ====================

  async getSpaces(teamId) {
    const response = await this.client.get(`/team/${teamId}/space`);
    return response.data.spaces;
  }

  async getSpace(spaceId) {
    const response = await this.client.get(`/space/${spaceId}`);
    return response.data;
  }

  async createSpace(teamId, data) {
    const response = await this.client.post(`/team/${teamId}/space`, data);
    return response.data;
  }

  async updateSpace(spaceId, data) {
    const response = await this.client.put(`/space/${spaceId}`, data);
    return response.data;
  }

  async deleteSpace(spaceId) {
    await this.client.delete(`/space/${spaceId}`);
    return true;
  }

  // ==================== FOLDERS ====================

  async getFolders(spaceId) {
    const response = await this.client.get(`/space/${spaceId}/folder`);
    return response.data.folders;
  }

  async getFolder(folderId) {
    const response = await this.client.get(`/folder/${folderId}`);
    return response.data;
  }

  async createFolder(spaceId, data) {
    const response = await this.client.post(`/space/${spaceId}/folder`, data);
    return response.data;
  }

  async updateFolder(folderId, data) {
    const response = await this.client.put(`/folder/${folderId}`, data);
    return response.data;
  }

  async deleteFolder(folderId) {
    await this.client.delete(`/folder/${folderId}`);
    return true;
  }

  // ==================== LISTS ====================

  async getFolderlessLists(spaceId) {
    const response = await this.client.get(`/space/${spaceId}/list`);
    return response.data.lists;
  }

  async getFolderLists(folderId) {
    const response = await this.client.get(`/folder/${folderId}/list`);
    return response.data.lists;
  }

  async getList(listId) {
    const response = await this.client.get(`/list/${listId}`);
    return response.data;
  }

  async createList(folderId, data) {
    const response = await this.client.post(`/folder/${folderId}/list`, data);
    return response.data;
  }

  async createFolderlessList(spaceId, data) {
    const response = await this.client.post(`/space/${spaceId}/list`, data);
    return response.data;
  }

  async updateList(listId, data) {
    const response = await this.client.put(`/list/${listId}`, data);
    return response.data;
  }

  async deleteList(listId) {
    await this.client.delete(`/list/${listId}`);
    return true;
  }

  // ==================== TASKS ====================

  async getTasks(listId, options = {}) {
    const params = new URLSearchParams();
    if (options.archived) params.append('archived', 'true');
    if (options.includeClosed) params.append('include_closed', 'true');
    if (options.subtasks) params.append('subtasks', 'true');
    if (options.statuses) options.statuses.forEach(s => params.append('statuses[]', s));
    if (options.assignees) options.assignees.forEach(a => params.append('assignees[]', a));
    if (options.dueDateGt) params.append('due_date_gt', options.dueDateGt);
    if (options.dueDateLt) params.append('due_date_lt', options.dueDateLt);

    const response = await this.client.get(`/list/${listId}/task?${params.toString()}`);
    return response.data.tasks;
  }

  async getTask(taskId) {
    const response = await this.client.get(`/task/${taskId}`);
    return response.data;
  }

  async createTask(listId, data) {
    const response = await this.client.post(`/list/${listId}/task`, data);
    return response.data;
  }

  async updateTask(taskId, data) {
    const response = await this.client.put(`/task/${taskId}`, data);
    return response.data;
  }

  async deleteTask(taskId) {
    await this.client.delete(`/task/${taskId}`);
    return true;
  }

  async bulkCreateTasks(listId, tasks, options = { delay: 200 }) {
    const results = [];
    for (const task of tasks) {
      try {
        const created = await this.createTask(listId, task);
        results.push({ success: true, task: created });
        // Rate limiting delay
        if (options.delay) {
          await new Promise(resolve => setTimeout(resolve, options.delay));
        }
      } catch (error) {
        results.push({ success: false, task: task.name, error: error.message });
      }
    }
    return results;
  }

  // ==================== CUSTOM FIELDS ====================

  async getCustomFields(listId) {
    const response = await this.client.get(`/list/${listId}/field`);
    return response.data.fields;
  }

  async setCustomFieldValue(taskId, fieldId, value) {
    const response = await this.client.post(`/task/${taskId}/field/${fieldId}`, { value });
    return response.data;
  }

  // ==================== COMMENTS ====================

  async getTaskComments(taskId) {
    const response = await this.client.get(`/task/${taskId}/comment`);
    return response.data.comments;
  }

  async createTaskComment(taskId, data) {
    const response = await this.client.post(`/task/${taskId}/comment`, data);
    return response.data;
  }

  // ==================== MEMBERS ====================

  async getListMembers(listId) {
    const response = await this.client.get(`/list/${listId}/member`);
    return response.data.members;
  }

  async getTaskMembers(taskId) {
    const response = await this.client.get(`/task/${taskId}/member`);
    return response.data.members;
  }

  // ==================== TAGS ====================

  async getSpaceTags(spaceId) {
    const response = await this.client.get(`/space/${spaceId}/tag`);
    return response.data.tags;
  }

  async createSpaceTag(spaceId, data) {
    const response = await this.client.post(`/space/${spaceId}/tag`, data);
    return response.data;
  }

  async addTagToTask(taskId, tagName) {
    const response = await this.client.post(`/task/${taskId}/tag/${tagName}`);
    return response.data;
  }

  async removeTagFromTask(taskId, tagName) {
    await this.client.delete(`/task/${taskId}/tag/${tagName}`);
    return true;
  }

  // ==================== TIME TRACKING ====================

  async getTaskTimeEntries(taskId) {
    const response = await this.client.get(`/task/${taskId}/time`);
    return response.data.data;
  }

  async createTimeEntry(teamId, data) {
    const response = await this.client.post(`/team/${teamId}/time_entries`, data);
    return response.data.data;
  }

  // ==================== WEBHOOKS ====================

  async getWebhooks(teamId) {
    const response = await this.client.get(`/team/${teamId}/webhook`);
    return response.data.webhooks;
  }

  async createWebhook(teamId, data) {
    const response = await this.client.post(`/team/${teamId}/webhook`, data);
    return response.data;
  }

  async deleteWebhook(webhookId) {
    await this.client.delete(`/webhook/${webhookId}`);
    return true;
  }

  // ==================== VIEWS ====================

  async getListViews(listId) {
    const response = await this.client.get(`/list/${listId}/view`);
    return response.data.views;
  }

  async createListView(listId, data) {
    const response = await this.client.post(`/list/${listId}/view`, data);
    return response.data;
  }

  // ==================== GOALS ====================

  async getGoals(teamId) {
    const response = await this.client.get(`/team/${teamId}/goal`);
    return response.data.goals;
  }

  async createGoal(teamId, data) {
    const response = await this.client.post(`/team/${teamId}/goal`, data);
    return response.data;
  }

  // ==================== UTILITY METHODS ====================

  async getFullHierarchy(teamId) {
    const hierarchy = { teamId, spaces: [] };
    const spaces = await this.getSpaces(teamId);

    for (const space of spaces) {
      const spaceData = {
        ...space,
        folders: [],
        lists: []
      };

      // Get folders and their lists
      const folders = await this.getFolders(space.id);
      for (const folder of folders) {
        const folderLists = await this.getFolderLists(folder.id);
        spaceData.folders.push({
          ...folder,
          lists: folderLists
        });
      }

      // Get folderless lists
      spaceData.lists = await this.getFolderlessLists(space.id);
      hierarchy.spaces.push(spaceData);
    }

    return hierarchy;
  }

  async searchTasks(teamId, query) {
    // Note: ClickUp search is limited, this is a basic implementation
    const hierarchy = await this.getFullHierarchy(teamId);
    const results = [];

    const searchInList = async (listId) => {
      const tasks = await this.getTasks(listId, { includeClosed: true });
      return tasks.filter(t =>
        t.name.toLowerCase().includes(query.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(query.toLowerCase()))
      );
    };

    for (const space of hierarchy.spaces) {
      for (const folder of space.folders) {
        for (const list of folder.lists) {
          const matches = await searchInList(list.id);
          results.push(...matches);
        }
      }
      for (const list of space.lists) {
        const matches = await searchInList(list.id);
        results.push(...matches);
      }
    }

    return results;
  }
}

export default ClickUpClient;
export { ClickUpClient };
