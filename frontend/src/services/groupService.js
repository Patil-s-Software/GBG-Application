import api from './api';


export const getGroupDetails = async (groupId) => {
  const response = await api.get(`api/groups/${groupId}`);
  return response.data;
};

export const addGroup = async (groupData) => {
    await api.post("/api/groups", groupData);
}

export const getGroups = async () => {
    return (await api.get("/api/groups")).data;
}

export const addMembersToGroup = async (groupId, emails) => {
    // Payload: { emails: ["bob@example.com", "alice@test.com"] }
    const response = await api.post(`/api/groupmembers/group/${groupId}/members`, { emails });
    return response.data;
};