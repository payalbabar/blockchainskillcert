import { supabase } from "../supabaseClient";

// ============ USER MANAGEMENT ============
export async function getUserProfile() {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return {
        id: "demo",
        name: "Demo Student",
        email: "demo@skillcert.com",
        role: "Student"
      };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError) throw profileError;

    return profile || { id: user.id, name: "Student", email: user.email };
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
}

export async function updateUserProfile(updates) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", user.id)
      .select();

    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error;
  }
}

// ============ DASHBOARD DATA ============
export async function fetchDashboardData() {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return {
        stats: { courses: 6, assignments: 5, messages: 3, certificates: 2 },
        user: { name: 'Demo Student', role: 'Student' },
      };
    }

    const { data: stats, error: statsError } = await supabase
      .from("user_stats")
      .select("*")
      .eq("user_id", user.id)
      .single();

    return {
      stats: stats || { courses: 0, assignments: 0, messages: 0, certificates: 0 },
      user: { name: 'Student', role: 'Learner' },
    };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return {
      stats: { courses: 0, assignments: 0, messages: 0, certificates: 0 },
      user: { name: 'Student', role: 'Learner' },
    };
  }
}

// ============ COURSE MANAGEMENT ============
export async function fetchCourses(filter = "all") {
  try {
    let query = supabase.from("courses").select("*");

    if (filter !== "all") {
      query = query.eq("category", filter);
    }

    const { data, error } = await query;
    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error("Error fetching courses:", error);
    return [];
  }
}

export async function enrollCourse(courseId) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("enrollments")
      .insert([{ user_id: user.id, course_id: courseId }])
      .select();

    if (error) throw error;

    return { success: true, data: data[0] };
  } catch (error) {
    console.error("Error enrolling in course:", error);
    throw error;
  }
}

export async function getUserEnrollments() {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return [];

    const { data, error } = await supabase
      .from("enrollments")
      .select("*")
      .eq("user_id", user.id);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching enrollments:", error);
    return [];
  }
}

export async function updateCourseProgress(courseId, progress) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("enrollments")
      .update({ progress_percentage: progress })
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .select();

    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error("Error updating course progress:", error);
    throw error;
  }
}

// ============ ASSIGNMENTS ============
export async function fetchAssignments() {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return [];

    const { data, error } = await supabase
      .from("assignments")
      .select("*")
      .eq("user_id", user.id)
      .order("due_date", { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching assignments:", error);
    return [];
  }
}

export async function submitAssignment(assignmentId, submission) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("assignment_submissions")
      .insert([{ 
        assignment_id: assignmentId, 
        user_id: user.id,
        submission_content: submission,
        submitted_at: new Date().toISOString()
      }])
      .select();

    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error("Error submitting assignment:", error);
    throw error;
  }
}

// ============ PAYMENTS & UPGRADES ============
export async function processCoursePayment(courseId, paymentMethod) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("payments")
      .insert([{
        user_id: user.id,
        course_id: courseId,
        payment_method: paymentMethod,
        status: "completed",
        amount: 99.99, // Get from course data
        transaction_date: new Date().toISOString()
      }])
      .select();

    if (error) throw error;

    // Enroll user in course after successful payment
    await enrollCourse(courseId);

    return { success: true, data: data[0] };
  } catch (error) {
    console.error("Error processing payment:", error);
    throw error;
  }
}

export async function upgradeAccount(tier = "pro") {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("profiles")
      .update({ subscription_tier: tier, upgraded_at: new Date().toISOString() })
      .eq("id", user.id)
      .select();

    if (error) throw error;

    // Log upgrade event
    await supabase.from("upgrade_events").insert([{
      user_id: user.id,
      tier: tier,
      timestamp: new Date().toISOString()
    }]);

    return { success: true, data: data[0] };
  } catch (error) {
    console.error("Error upgrading account:", error);
    throw error;
  }
}

// ============ CERTIFICATES ============
export async function fetchCertificates() {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return [];

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .eq("user_id", user.id)
      .order("issued_date", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching certificates:", error);
    return [];
  }
}

export async function createCertificate(courseId, certificateData) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("certificates")
      .insert([{
        user_id: user.id,
        course_id: courseId,
        title: certificateData.title,
        issued_date: new Date().toISOString(),
        certificate_url: certificateData.url,
        credential_id: certificateData.credentialId
      }])
      .select();

    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error("Error creating certificate:", error);
    throw error;
  }
}

// ============ MESSAGES ============
export async function fetchMessages() {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return [];

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching messages:", error);
    return [];
  }
}

export async function sendMessage(recipientId, messageContent) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("messages")
      .insert([{
        user_id: user.id,
        recipient_id: recipientId,
        content: messageContent,
        created_at: new Date().toISOString(),
        is_read: false
      }])
      .select();

    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
}

// ============ HELP & SUPPORT ============
export async function submitHelpQuery(message, category = "general") {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from("help_queries")
      .insert([{
        message,
        category,
        user_id: user?.id || null,
        created_at: new Date().toISOString()
      }])
      .select();

    if (error) throw error;
    return { success: true, data: data[0] };
  } catch (error) {
    console.error("Error submitting help query:", error);
    throw error;
  }
}

export async function fetchFAQs(category = "all") {
  try {
    let query = supabase.from("faqs").select("*");

    if (category !== "all") {
      query = query.eq("category", category);
    }

    const { data, error } = await query.order("order", { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    return [];
  }
}

// ============ NFTS ============
export async function fetchUserNFTs() {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return [];

    const { data, error } = await supabase
      .from("user_nfts")
      .select("*")
      .eq("user_id", user.id)
      .order("mint_date", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching NFTs:", error);
    return [];
  }
}

export async function mintNFT(certificateId, nftMetadata) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("user_nfts")
      .insert([{
        user_id: user.id,
        certificate_id: certificateId,
        name: nftMetadata.name,
        description: nftMetadata.description,
        image_url: nftMetadata.imageUrl,
        mint_date: new Date().toISOString(),
        contract_address: nftMetadata.contractAddress || null,
        token_id: nftMetadata.tokenId || null
      }])
      .select();

    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error("Error minting NFT:", error);
    throw error;
  }
}

export default {
  // User
  getUserProfile,
  updateUserProfile,
  // Dashboard
  fetchDashboardData,
  // Courses
  fetchCourses,
  enrollCourse,
  getUserEnrollments,
  updateCourseProgress,
  // Assignments
  fetchAssignments,
  submitAssignment,
  // Payments
  processCoursePayment,
  upgradeAccount,
  // Certificates
  fetchCertificates,
  createCertificate,
  // Messages
  fetchMessages,
  sendMessage,
  // Help
  submitHelpQuery,
  fetchFAQs,
  // NFTs
  fetchUserNFTs,
  mintNFT,
};
