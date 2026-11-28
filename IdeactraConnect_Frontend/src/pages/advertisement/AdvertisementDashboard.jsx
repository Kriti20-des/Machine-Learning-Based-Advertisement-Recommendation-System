import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

import {
  Megaphone,
  Eye,
  MousePointerClick,
  BarChart3,
} from "lucide-react";


export default function AdvertisementDashboard() {

  const [ads, setAds] = useState([]);

  const navigate = useNavigate();


  useEffect(() => {
      fetchAds();
    }, []);


  const fetchAds = async () => {
        try {

            const response = await api.get("/ads");

            setAds(response.data);

        } catch (error) {

            console.log(
             "Error fetching advertisements",
              error
            );

        }

    };


  const activeAds = ads.filter(
        ad => ad.status === "active"
    ).length;

  const pendingAds = ads.filter(
      ad => ad.status === "pending"
    ).length;

  const stats = [

    {
      title: "Total Campaigns",
      value: ads.length,
      icon: Megaphone,
    },

    {
      title: "Active Campaigns",
      value: activeAds,
      icon: Eye,
    },

    {
      title: "Pending Campaigns",
      value: pendingAds,
      icon: MousePointerClick,
    },

    {
      title: "CTR",
      value: "Coming Soon",
      icon: BarChart3,
    },

  ];


  return (

    <div className="min-h-screen bg-[#f5f5f7] py-10">

      <div className="max-w-6xl mx-auto px-6">

        {/* Header */}

        <div className="flex justify-between items-center">

          <div>

            <h1 className="text-3xl font-bold text-[#0B1736]">
              Advertisement Dashboard
            </h1>


            <p className="text-slate-500 mt-2">
              Manage your advertising campaigns.
            </p>


          </div>

          <button

            onClick={() => navigate("/campaign-configuration")}

            className="
            bg-[#0B1736]
            text-white
            px-6
            py-3
            rounded-xl
            hover:opacity-90
            "

          >

            + Create Campaign

          </button>

        </div>

        {/* Stats Cards */}

        <div className="
        grid
        grid-cols-1
        md:grid-cols-2
        lg:grid-cols-4
        gap-6
        mt-10
        ">

          {stats.map((item)=>{

            const Icon = item.icon;

            return (

              <div

                key={item.title}

                className="
                bg-white
                rounded-2xl
                shadow
                border
                border-slate-200
                p-6
                "

              >

                <div className="flex justify-between items-center">

                  <div>

                    <p className="text-sm text-slate-500">

                      {item.title}

                    </p>

                    <h2 className="text-3xl font-bold mt-3">

                      {item.value}

                    </h2>


                  </div>

                  <div className="
                  w-14
                  h-14
                  rounded-xl
                  bg-blue-50
                  flex
                  items-center
                  justify-center
                  ">

                    <Icon
                      size={28}
                      className="text-[#0B1736]"
                    />

                  </div>

                </div>

              </div>


            );

          })}



        </div>


        {/* Campaign Summary */}


        <div className="
        bg-white
        rounded-2xl
        border
        shadow
        mt-10
        p-8
        ">


          <h2 className="text-xl font-bold mb-5">

            Campaign Summary

          </h2>


          <div className="space-y-4">


            <div className="flex justify-between">

              <span>
                Total Campaigns
              </span>


              <b>
                {ads.length}
              </b>


            </div>



            <div className="flex justify-between">

              <span>
                Active Campaigns
              </span>


              <b>
                {activeAds}
              </b>


            </div>


            <div className="flex justify-between">

              <span>
                Pending Campaigns
              </span>


              <b>
                {pendingAds}
              </b>


            </div>


          </div>


        </div>


        {/* My Advertisements */}


        <div className="
        bg-white
        rounded-2xl
        border
        shadow
        mt-10
        p-8
        ">

          <h2 className="text-xl font-bold mb-5">

            My Campaigns

          </h2>



          {
            ads.length === 0 ?


            (

              <p className="text-slate-500">

                No campaigns created yet.

              </p>


            )


            :


            (

            <div className="overflow-x-auto">


              <table className="w-full">


                <thead>


                  <tr className="border-b text-left">


                    <th className="py-3">
                      Title
                    </th>


                    <th>
                      Company
                    </th>


                    <th>
                      Budget
                    </th>


                    <th>
                      Status
                    </th>


                    <th>
                      Action
                    </th>


                  </tr>


                </thead>



                <tbody>


                {
                  ads.map((ad)=>(


                    <tr
                      key={ad.id}
                      className="border-b"
                    >


                      <td className="py-3">
                        {ad.title}
                      </td>



                      <td>
                        {ad.company_name}
                      </td>



                      <td>
                        ${ad.budget || 0}
                      </td>




                      <td>

                        <span className="
                        px-3
                        py-1
                        rounded-full
                        bg-green-100
                        text-green-700
                        text-sm
                        ">

                          {ad.status || "Pending"}

                        </span>

                      </td>



                      <td>

                        <button
                          className="
                          text-blue-600
                          hover:underline
                          "
                        >
                          View
                        </button>

                      </td>


                    </tr>


                  ))
                }


                </tbody>


              </table>


            </div>

            )

          }



        </div>



      </div>


    </div>


  );

}