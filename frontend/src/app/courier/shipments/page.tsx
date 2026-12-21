return (
    <div className="space-y-5 pb-16">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-courier-textprimary">
          Daftar Pengiriman
        </h2>
        <p className="text-xs sm:text-sm text-courier-textsecondary mt-0.5">
          Kelola rute, navigasi GPS, dan laporkan status pengiriman Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left Column: Filter & Shipment Cards */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <ShipmentFilterToolbar
            search={search}
            onSearchChange={setSearch}
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />

          <div className="space-y-3">
            {loading && (
              <div className="p-8 text-center text-courier-textsecondary text-xs animate-pulse">
                Memuat daftar pengiriman...
              </div>
            )}
            {!loading && visibleShipments.length === 0 && (
              <div className="p-8 text-center text-courier-textsecondary text-xs">
                Tidak ada jadwal pengiriman ditemukan.
              </div>
            )}
            {!loading &&
              visibleShipments.map((shipment) => {
                const proofKey = shipment.order?.id || shipment.id;
                return (
                  <ShipmentCard
                    key={shipment.id}
                    shipment={shipment}
                    isSelected={selectedShipment?.id === shipment.id}
                    isUpdating={updatingId === shipment.id}
                    proof={getProofByKey(proofKey)}
                    onSelect={() => setSelectedShipment(shipment)}
                    onUpdateProof={(updates) =>
                      updateProofData(proofKey, updates)
                    }
                    onOpenStatusConfirm={(id, status) =>
                      setPendingStatusUpdate({ id, status })
                    }
                  />
                );
              })}
          </div>
        </div>

        {/* Right Column: Map & GIS */}
        <ShipmentTrackingSidebar selectedShipment={selectedShipment} />
      </div>

      {/* Modal Catatan & Konfirmasi Status */}
      <UpdateStatusModal
        pendingUpdate={pendingStatusUpdate}
        isSubmitting={Boolean(
          pendingStatusUpdate && updatingId === pendingStatusUpdate.id,
        )}
        onClose={() => setPendingStatusUpdate(null)}
        onConfirm={handleUpdateStatus}
      />
    </div>
  );