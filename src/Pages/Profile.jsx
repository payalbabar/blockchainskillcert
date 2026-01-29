import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import "../style/Profile.css";

function Profile() {
  const [userProfile, setUserProfile] = useState({
    full_name: "Loading...",
    email: "Loading...",
    student_id: "Loading...",
    institute: "Loading...",
    enrollment_date: "Loading...",
    role: "Loading...",
    avatar_url: "/images/profileicon.png",
  });

  const [nfts, setNfts] = useState([]);
  const [showNFTs, setShowNFTs] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get current authenticated user
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          // Fetch dummy profile from backend (where id = 'dummy')
          const { data: dummyProfile, error: dummyError } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", "dummy")
            .single();

          if (dummyError || !dummyProfile) {
            setUserProfile({
              full_name: "Demo Student",
              email: "demo@skillcert.com",
              student_id: "SC-DEMO",
              institute: "SkillCert Academy",
              enrollment_date: "October 2025",
              role: "Demo User",
              avatar_url:
                "https://cdn-icons-png.flaticon.com/512/9815/9815472.png",
            });
            setNfts([
              {
                id: "dummy-nft-1",
                name: "Demo NFT Certificate",
                image_url:
                  "https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP",
                description: "Sample NFT for demo user.",
                mint_date: new Date().toISOString(),
              },
            ]);
          } else {
            setUserProfile({
              full_name: dummyProfile.full_name || "Demo Student",
              email: dummyProfile.email || "demo@skillcert.com",
              student_id: dummyProfile.student_id || "SC-DEMO",
              institute: dummyProfile.institute || "SkillCert Academy",
              enrollment_date: dummyProfile.created_at
                ? new Date(dummyProfile.created_at).toLocaleDateString(
                    "en-US",
                    { month: "long", year: "numeric" }
                  )
                : "October 2025",
              role: dummyProfile.role || "Demo User",
              avatar_url:
                dummyProfile.avatar_url ||
                "https://cdn-icons-png.flaticon.com/512/9815/9815472.png",
            });

            // Optionally fetch dummy NFTs
            const { data: dummyNfts } = await supabase
              .from("user_nfts")
              .select("*")
              .eq("user_id", "dummy");

            setNfts(
              dummyNfts && dummyNfts.length > 0
                ? dummyNfts.map((nft) => ({
                    ...nft,
                    image_url:
                      nft.image_url ||
                      "https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP",
                  }))
                : [
                    {
                      id: "dummy-nft-1",
                      name: "Demo NFT Certificate",
                      image_url:
                        "https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP",
                      description: "Sample NFT for demo user.",
                      mint_date: new Date().toISOString(),
                    },
                  ]
            );
          }
          setLoading(false);
          return;
        }

        // Fetch profile data for logged-in user
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (profileError) {
          console.error("Error fetching profile:", profileError);
        }

        const formattedDate = profile?.created_at
          ? new Date(profile.created_at).toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })
          : "N/A";

        setUserProfile({
          full_name: profile?.full_name || "Student",
          email: user.email || "N/A",
          student_id: profile?.student_id || "Not Assigned",
          institute: profile?.institute || "SkillCert Academy",
          enrollment_date: formattedDate,
          role: profile?.role || "Computer Science Student",
          avatar_url: profile?.avatar_url || "/images/profileicon.png",
        });

        // Fetch NFTs for this user
        const { data: nftsData, error: nftsError } = await supabase
          .from("user_nfts")
          .select("*")
          .eq("user_id", user.id)
          .order("mint_date", { ascending: false });

        if (nftsError) {
          console.error("Error fetching NFTs:", nftsError);
        } else {
          setNfts(nftsData || []);
        }
      } catch (error) {
        console.error("Error fetching profile or NFTs:", error);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  return (
    <div className="profile-container">
      <div className="profile-card">
        <img
          src={userProfile.avatar_url}
          alt="Profile"
          className="profile-avatar"
          onError={(e) => {
            e.target.src = "/images/profileicon.png";
          }}
        />
        <h1 className="profile-name">{userProfile.full_name}</h1>
        <p className="profile-role">{userProfile.role}</p>

        <div className="profile-details">
          <p>
            <strong>Email:</strong> {userProfile.email}
          </p>
          <p>
            <strong>Student ID:</strong> {userProfile.student_id}
          </p>
          <p>
            <strong>Institute:</strong> {userProfile.institute}
          </p>
          <p>
            <strong>Enrollment Date:</strong> {userProfile.enrollment_date}
          </p>
        </div>

        <button
          className="nft-toggle-btn"
          onClick={() => setShowNFTs(!showNFTs)}
        >
          {showNFTs ? "Hide NFTs" : "Show My NFTs"} ({nfts.length})
        </button>

        {showNFTs && (
          <div className="nft-section">
            <h2 className="nft-title">My NFT Collection</h2>
            {loading ? (
              <div className="loading-container">
                <p>Loading NFTs...</p>
              </div>
            ) : nfts.length > 0 ? (
              <div className="nft-grid">
                {nfts.map((nft) => (
                  <div key={nft.id} className="nft-card">
                    <div className="nft-image-wrapper">
                      <img
                        src={nft.image_url || "/images/profileicon.png"}
                        alt={`NFT: ${nft.name}`}
                        className="nft-image"
                        onError={(e) => {
                          e.target.src = "/images/profileicon.png";
                        }}
                      />
                    </div>
                    <div className="nft-info">
                      <p className="nft-name">{nft.name}</p>
                      {nft.description && (
                        <p className="nft-description">{nft.description}</p>
                      )}
                      {nft.mint_date && (
                        <p className="nft-date">
                          Minted:{" "}
                          {new Date(nft.mint_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-nfts">
                <p>No NFTs found in your collection yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile; 
