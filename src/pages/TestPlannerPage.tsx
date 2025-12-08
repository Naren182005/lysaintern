import React from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import TestPlanner from "@/components/planner/TestPlanner";

const TestPlannerPage: React.FC = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/");
  };

  return (
    <Layout>
      <TestPlanner onBack={handleBack} />
    </Layout>
  );
};

export default TestPlannerPage;
