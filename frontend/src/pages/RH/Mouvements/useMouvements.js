import { useCallback, useEffect, useState } from "react";
import api from "../../../lib/api";
import { API_AGENTS, API_MOUVEMENTS, MODES } from "./constants";


export default function useMouvements(mode) {
  const config = MODES[mode];
  const [agents, setAgents] = useState([]);
  const [mouvements, setMouvements] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [agentsRes, mouvementsRes] = await Promise.all([
        api.get(API_AGENTS),
        api.get(`${API_MOUVEMENTS}?type=${config.type}`),
      ]);
      setAgents(agentsRes.data.data ?? agentsRes.data);
      setMouvements(mouvementsRes.data.data ?? mouvementsRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [config.type]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { config, agents, mouvements, loading, fetchData };
}