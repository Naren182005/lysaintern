import React from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import FullTest from "@/components/fulltest/FullTest";

const FullTestPage: React.FC = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/");
  };

  return (
    <Layout>
      <FullTest onBack={handleBack} />
    </Layout>
  );
};

export default FullTestPage;
